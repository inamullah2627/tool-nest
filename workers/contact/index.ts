import { tools } from "../../src/data/tools";
import {
  CONTACT_ACTION,
  inquiryLabels,
  isContactEmail,
  isInquiryType,
  showToolSelection,
  validateContactFields,
} from "../../src/lib/contact/contact";

type Email = {
  to: string;
  from: string;
  replyTo: string;
  subject: string;
  text: string;
};

type Env = {
  ALLOWED_ORIGINS?: string;
  CONTACT_TO_EMAIL?: string;
  CONTACT_FROM_EMAIL?: string;
  TURNSTILE_SECRET_KEY?: string;
  EMAIL?: { send(message: Email): Promise<{ messageId: string }> };
  CONTACT_RATE_LIMIT?: {
    limit(input: { key: string }): Promise<{ success: boolean }>;
  };
};

const BODY_LIMIT = 16 * 1024;
const SITEVERIFY = "https://challenges.cloudflare.com/turnstile/v0/siteverify";
const toolNames = new Map(tools.map(({ slug, name }) => [slug, name]));

class InvalidRequest extends Error {
  constructor(
    readonly status: number,
    readonly code: string,
  ) {
    super(code);
  }
}

function allowedOrigins(value = "") {
  const entries = value.split(",").map((entry) => entry.trim());
  for (const entry of entries) {
    const url = URL.parse(entry);
    if (
      !url ||
      url.origin !== entry ||
      url.hostname.includes("*") ||
      !(
        url.protocol === "https:" ||
        (url.protocol === "http:" &&
          ["localhost", "127.0.0.1", "[::1]"].includes(url.hostname))
      )
    ) {
      return null;
    }
  }
  return entries;
}

async function readPayload(request: Request): Promise<unknown> {
  if (Number(request.headers.get("Content-Length")) > BODY_LIMIT) {
    throw new InvalidRequest(413, "payload_too_large");
  }
  if (!request.body) throw new InvalidRequest(400, "invalid_fields");

  const reader = request.body.getReader();
  const bytes = new Uint8Array(BODY_LIMIT);
  let size = 0;
  try {
    for (;;) {
      const { value, done } = await reader.read();
      if (done) break;
      if (size + value.byteLength > BODY_LIMIT) {
        void reader.cancel().catch(() => {});
        throw new InvalidRequest(413, "payload_too_large");
      }
      bytes.set(value, size);
      size += value.byteLength;
    }
    return JSON.parse(
      new TextDecoder("utf-8", { fatal: true }).decode(bytes.subarray(0, size)),
    );
  } catch (error) {
    if (error instanceof InvalidRequest) throw error;
    throw new InvalidRequest(400, "invalid_fields");
  } finally {
    reader.releaseLock();
  }
}

function validatePayload(payload: unknown) {
  if (!payload || typeof payload !== "object" || Array.isArray(payload)) {
    throw new InvalidRequest(400, "invalid_fields");
  }
  const {
    name,
    email,
    inquiry,
    tool = "",
    subject,
    message,
    token,
    ...extra
  } = payload as Record<string, unknown>;
  if (
    Object.keys(extra).length ||
    typeof name !== "string" ||
    typeof email !== "string" ||
    typeof subject !== "string" ||
    typeof message !== "string" ||
    !isInquiryType(inquiry) ||
    typeof tool !== "string" ||
    (tool !== "" && (!showToolSelection(inquiry) || !toolNames.has(tool)))
  ) {
    throw new InvalidRequest(400, "invalid_fields");
  }
  const fields = { name, email, inquiry, tool, subject, message };
  if (Object.keys(validateContactFields(fields)).length) {
    throw new InvalidRequest(400, "invalid_fields");
  }
  if (typeof token !== "string" || !/^[\x21-\x7e]{1,2048}$/.test(token)) {
    throw new InvalidRequest(400, "verification_failed");
  }
  return { fields, token };
}

const contactWorker = {
  async fetch(request: Request, env: Env): Promise<Response> {
    const headers = new Headers({
      "Cache-Control": "no-store",
      Vary: "Origin, Access-Control-Request-Method, Access-Control-Request-Headers",
    });
    const reply = (status: number, code: string) =>
      Response.json({ code }, { status, headers });

    if (new URL(request.url).pathname !== "/api/contact")
      return reply(404, "not_found");

    try {
      const origins = allowedOrigins(env.ALLOWED_ORIGINS);
      if (!origins) return reply(503, "unavailable");
      const origin = request.headers.get("Origin");
      if (!origin || !origins.includes(origin))
        return reply(403, "origin_denied");
      headers.set("Access-Control-Allow-Origin", origin);

      if (request.method === "OPTIONS") {
        const requestedHeaders = request.headers.get(
          "Access-Control-Request-Headers",
        );
        if (
          request.headers.get("Access-Control-Request-Method") !== "POST" ||
          (requestedHeaders &&
            requestedHeaders
              .split(",")
              .some((header) => header.trim().toLowerCase() !== "content-type"))
        ) {
          return reply(403, "preflight_denied");
        }
        headers.set("Access-Control-Allow-Methods", "POST");
        headers.set("Access-Control-Allow-Headers", "Content-Type");
        return new Response(null, { status: 204, headers });
      }
      if (request.method !== "POST") {
        headers.set("Allow", "POST, OPTIONS");
        return reply(405, "method_not_allowed");
      }

      const {
        CONTACT_TO_EMAIL: to,
        CONTACT_FROM_EMAIL: from,
        TURNSTILE_SECRET_KEY: secret,
        CONTACT_RATE_LIMIT: limiter,
        EMAIL,
      } = env;
      if (
        !to ||
        !isContactEmail(to) ||
        !from ||
        !isContactEmail(from) ||
        !secret?.trim() ||
        typeof EMAIL?.send !== "function" ||
        typeof limiter?.limit !== "function"
      ) {
        return reply(503, "unavailable");
      }

      // Cloudflare sets this header at its public edge. Never use X-Forwarded-For.
      const ip = request.headers.get("CF-Connecting-IP");
      if (!ip) return reply(403, "origin_denied");
      if (!(await limiter.limit({ key: ip })).success) {
        headers.set("Retry-After", "60");
        return reply(429, "rate_limited");
      }

      if (
        request.headers
          .get("Content-Type")
          ?.split(";")[0]
          ?.trim()
          .toLowerCase() !== "application/json" ||
        ![null, "identity"].includes(request.headers.get("Content-Encoding"))
      ) {
        return reply(415, "unsupported_media_type");
      }

      const { fields, token } = validatePayload(await readPayload(request));
      const verification = await fetch(SITEVERIFY, {
        method: "POST",
        body: new URLSearchParams({ secret, response: token, remoteip: ip }),
        signal: AbortSignal.timeout(8000),
        redirect: "error",
      });
      if (!verification.ok) return reply(503, "unavailable");
      const result = (await verification.json()) as {
        success?: boolean;
        hostname?: string;
        action?: string;
        "error-codes"?: string[];
      };
      if (
        result["error-codes"]?.some((code) =>
          [
            "internal-error",
            "missing-input-secret",
            "invalid-input-secret",
          ].includes(code),
        )
      ) {
        return reply(503, "unavailable");
      }
      if (
        result.success !== true ||
        result.hostname !== new URL(origin).hostname ||
        result.action !== CONTACT_ACTION
      ) {
        return reply(400, "verification_failed");
      }

      const accepted = await EMAIL.send({
        to,
        from,
        replyTo: fields.email.trim(),
        subject: "SpiffyTool contact form",
        text: [
          `Name: ${fields.name.trim()}`,
          `Email: ${fields.email.trim()}`,
          `Inquiry: ${inquiryLabels[fields.inquiry]}`,
          ...(fields.tool ? [`Tool: ${toolNames.get(fields.tool)}`] : []),
          `Subject: ${fields.subject.trim()}`,
          "",
          fields.message.trim(),
        ].join("\n"),
      });
      return accepted.messageId
        ? reply(200, "accepted")
        : reply(503, "unavailable");
    } catch (error) {
      if (error instanceof InvalidRequest)
        return reply(error.status, error.code);
      return reply(503, "unavailable");
    }
  },
};

export default contactWorker;

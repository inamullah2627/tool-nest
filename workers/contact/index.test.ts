import { afterEach, expect, it, vi } from "vitest";
import worker from "./index";

const origin = "https://spiffytool.com";
const valid = {
  name: "QA Visitor",
  email: "visitor@example.com",
  inquiry: "report-a-bug",
  tool: "word-counter",
  subject: "Example bug",
  message: "Example notes.",
  token: "sample-token",
};
const passed = { success: true, hostname: "spiffytool.com", action: "contact" };

function setup() {
  const send = vi.fn(async () => ({ messageId: "simulated-id" }));
  const limit = vi.fn(async () => ({ success: true }));
  const verify = vi.fn(async () => Response.json(passed));
  vi.stubGlobal("fetch", verify);
  const env = {
    ALLOWED_ORIGINS: origin,
    CONTACT_FROM_EMAIL: "contact@example.com",
    CONTACT_TO_EMAIL: "private@example.com",
    TURNSTILE_SECRET_KEY: "simulated-key",
    EMAIL: { send },
    CONTACT_RATE_LIMIT: { limit },
  };
  function request(body: unknown = valid, method = "POST", headers = {}) {
    return worker.fetch(
      new Request("https://worker.example.com/api/contact", {
        method,
        headers: {
          Origin: origin,
          "Content-Type": "application/json",
          "CF-Connecting-IP": "192.0.2.1",
          ...headers,
        },
        body: method === "POST" ? JSON.stringify(body) : undefined,
      }),
      env,
    );
  }
  return { request, send, limit, verify, env };
}

afterEach(() => vi.unstubAllGlobals());

it("accepts valid email and rejects replay of the same token", async () => {
  const { request, send, verify } = setup();
  const response = await request();
  expect(response.status).toBe(200);
  expect(await response.json()).toEqual({ code: "accepted" });
  expect(send).toHaveBeenCalledWith({
    to: "private@example.com",
    from: "contact@example.com",
    replyTo: "visitor@example.com",
    subject: "SpiffyTool contact form",
    text: expect.stringContaining("Tool: Word Counter"),
  });
  verify.mockResolvedValueOnce(
    Response.json({ success: false, "error-codes": ["timeout-or-duplicate"] }),
  );
  expect((await request()).status).toBe(400);
  expect(send).toHaveBeenCalledTimes(1);
});

it.each([
  [{ name: undefined }, 400],
  [{ email: "broken" }, 400],
  [{ email: "ok@example.com\r\nBcc: bad@example.com" }, 400],
  [{ message: " " }, 400],
  [{ message: "x".repeat(2001) }, 400],
  [{ message: "x".repeat(17000) }, 413],
  [{ token: undefined }, 400],
  [{ tool: "unknown" }, 400],
  [{ to: "other@example.com" }, 400],
])("rejects invalid payloads (%#)", async (fields, status) => {
  const { request, verify, send } = setup();
  expect((await request({ ...valid, ...fields })).status).toBe(status);
  expect(verify).not.toHaveBeenCalled();
  expect(send).not.toHaveBeenCalled();
});

it("enforces exact origins, preflight policy, methods and media type", async () => {
  const { request, verify } = setup();
  const denied = await request(valid, "POST", {
    Origin: "https://spiffytool.com.example.org",
  });
  expect(denied.status).toBe(403);
  expect(denied.headers.has("Access-Control-Allow-Origin")).toBe(false);
  const preflight = await request(null, "OPTIONS", {
    "Access-Control-Request-Method": "POST",
    "Access-Control-Request-Headers": "content-type",
  });
  expect(preflight.status).toBe(204);
  expect(preflight.headers.get("Access-Control-Allow-Origin")).toBe(origin);
  expect(
    (await request(null, "OPTIONS", { "Access-Control-Request-Method": "PUT" }))
      .status,
  ).toBe(403);
  expect((await request(null, "GET")).status).toBe(405);
  expect(
    (await request(valid, "POST", { "Content-Type": "text/plain" })).status,
  ).toBe(415);
  expect(verify).not.toHaveBeenCalled();
});

it.each([
  { success: false, "error-codes": ["invalid-input-response"] },
  { ...passed, hostname: "other.example.com" },
  { ...passed, action: "other" },
  { success: true, hostname: "example.com" },
])("rejects failed verification or mismatched claims (%#)", async (result) => {
  const { request, verify, send } = setup();
  verify.mockResolvedValueOnce(Response.json(result));
  expect((await request()).status).toBe(400);
  expect(send).not.toHaveBeenCalled();
});

it("fails closed on throttling, missing configuration and provider failures", async () => {
  const { request, limit, send, verify, env } = setup();
  limit.mockResolvedValueOnce({ success: false });
  expect((await request()).status).toBe(429);
  expect(verify).not.toHaveBeenCalled();
  verify.mockRejectedValueOnce(new Error("provider failure"));
  expect((await request()).status).toBe(503);
  send.mockRejectedValueOnce(new Error("private@example.com"));
  const failure = await request();
  expect(failure.status).toBe(503);
  expect(await failure.json()).toEqual({ code: "unavailable" });
  env.TURNSTILE_SECRET_KEY = "";
  expect((await request()).status).toBe(503);
});

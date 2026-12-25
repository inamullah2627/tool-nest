import { createHmac, randomBytes } from "node:crypto";
import { within } from "./session.mjs";

const key = randomBytes(32);
export function destinationHint(host) {
  return {
    hostClass: ["stats.g.doubleclick.net", "www.google.com", "www.googleadservices.com",
      "region1.google-analytics.com", "analytics.google-analytics.com"].includes(host)
      ? host : "unknown",
    hostToken: createHmac("sha256", key).update(host).digest("hex").slice(0, 16),
  };
}

// Serialized by Playwright. Compare decision times against the browser's own clock.
export function readConsent() {
  const value = JSON.parse(localStorage.getItem("spiffytool:analytics-consent") ?? "null");
  const now = Date.now();
  return value?.version === 2 && value.decision === "accepted" &&
    Number.isSafeInteger(value.decidedAt) && value.decidedAt <= now &&
    Number.isSafeInteger(value.expiresAt) && value.expiresAt > now &&
    { decidedAt: value.decidedAt, expiresAt: value.expiresAt };
}

export function validate(value, start, now, elapsed) {
  if (!value || !Number.isSafeInteger(value.decidedAt) || !Number.isSafeInteger(value.expiresAt))
    return "invalid";
  if (![start, now].every(Number.isSafeInteger) || start > now || value.decidedAt > now)
    return "future";
  if (!(elapsed >= 0 && elapsed < 500) || now - start >= 500 || value.expiresAt <= now)
    return "stale";
  return "current";
}

export async function checkFrame(frame, gate, timing = {}, clock = () => performance.now(), wall = Date.now) {
  const begin = clock();
  const result = await within(async () => {
    const source = frame();
    // Drain queued browser work before starting the timed storage read.
    await source.evaluate(() => true);
    const tick = clock();
    if (!gate() || tick - begin >= 2000) return null;
    const start = wall();
    const value = await source.evaluate(readConsent);
    return { value, start, tick };
  }, 2000);
  const end = clock();
  timing.totalMs = Math.ceil(end - begin);
  if (!gate()) return "gate-closed";
  if (!result.done || !result.value || !(end - begin >= 0 && end - begin < 2000)) return "unavailable";
  const { value, start, tick } = result.value;
  // Broker dispatch precedes the observation. Its age conservatively bounds the
  // observation age without subtracting Edge wall time from Node wall time.
  timing.readMs = Math.ceil(end - tick);
  return validate(value, start, wall(), end - tick);
}

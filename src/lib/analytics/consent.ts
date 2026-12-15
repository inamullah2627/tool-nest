export const consentKey = "spiffytool:analytics-consent";
export const consentVersion = 2;
export type Decision = "accepted" | "rejected" | "withdrawn";
export type ConsentState =
  Decision | "undecided" | "expired" | "invalid" | "unavailable" | "ineligible";

export function consentExpiry(now: number) {
  const date = new Date(now);
  const day = date.getUTCDate();
  date.setUTCDate(1);
  date.setUTCMonth(date.getUTCMonth() + 6);
  const lastDay = new Date(
    Date.UTC(date.getUTCFullYear(), date.getUTCMonth() + 1, 0),
  ).getUTCDate();
  date.setUTCDate(Math.min(day, lastDay));
  return date.getTime();
}

export function parseConsent(raw: string | null, now: number) {
  if (raw === null) return { state: "undecided" } as const;
  try {
    const value = JSON.parse(raw);
    if (
      value === null ||
      typeof value !== "object" ||
      Object.keys(value).length !== 4 ||
      value.version !== consentVersion ||
      !["accepted", "rejected", "withdrawn"].includes(value.decision) ||
      !Number.isSafeInteger(value.expiresAt) ||
      !Number.isSafeInteger(value.decidedAt) ||
      value.decidedAt < 0 ||
      value.decidedAt > now ||
      value.expiresAt !== consentExpiry(value.decidedAt)
    )
      return { state: "invalid" } as const;
    if (value.expiresAt <= now) return { state: "expired" } as const;
    return { state: value.decision as Decision, expiresAt: value.expiresAt };
  } catch {
    return { state: "invalid" } as const;
  }
}

export function readConsent() {
  try {
    return parseConsent(window.localStorage.getItem(consentKey), Date.now());
  } catch {
    return { state: "unavailable" } as const;
  }
}

export function saveConsent(decision: Decision) {
  try {
    const decidedAt = Date.now();
    window.localStorage.setItem(
      consentKey,
      JSON.stringify({
        version: consentVersion,
        decision,
        decidedAt,
        expiresAt: consentExpiry(decidedAt),
      }),
    );
    return readConsent();
  } catch {
    return { state: "unavailable" } as const;
  }
}

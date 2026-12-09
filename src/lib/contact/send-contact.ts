import type { ContactFields } from "./contact";

export async function sendContact(
  url: string,
  fields: ContactFields,
  token: string,
) {
  const response = await fetch(url, {
    method: "POST",
    credentials: "omit",
    redirect: "error",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ ...fields, token }),
    signal: AbortSignal.timeout(20000),
  });
  if (response.status === 429)
    return "Please wait a minute before trying again.";
  const { code } = (await response.json()) as { code?: string };
  if (response.status === 200 && code === "accepted") return null;
  if (code === "verification_failed")
    return "Please complete a fresh security check and try again.";
  if (code === "invalid_fields" || code === "payload_too_large") {
    return "Check your entries and try again.";
  }
  return "We could not confirm your submission. Please try again later.";
}

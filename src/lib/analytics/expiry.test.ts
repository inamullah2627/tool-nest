import { afterEach, expect, it, vi } from "vitest";
import {
  consentExpiry,
  consentKey,
  parseConsent,
  readConsent,
  saveConsent,
} from "./consent";
import { createTagAdapter, clearAnalyticsCookies } from "./google-tag";
import {
  analyticsMeasurementId,
  analyticsOrigin,
} from "../../config/analytics";

const start = Date.UTC(2023, 7, 31, 12);
const end = Date.UTC(2024, 1, 29, 12);
const record = {
  version: 2,
  decision: "accepted",
  decidedAt: start,
  expiresAt: end,
};
afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllGlobals();
});

it.each(["accepted", "rejected", "withdrawn"])(
  "expires %s at the clamped UTC instant",
  (decision) => {
    const raw = JSON.stringify({ ...record, decision });
    expect(consentExpiry(start)).toBe(end);
    expect(parseConsent(raw, end - 1).state).toBe(decision);
    for (const time of [end, end + 1])
      expect(parseConsent(raw, time).state).toBe("expired");
  },
);
it.each([start + 1, -1, 0.2, null, "yesterday", Number.MAX_SAFE_INTEGER])(
  "rejects invalid decision timestamp %s",
  (decidedAt) => {
    expect(
      parseConsent(JSON.stringify({ ...record, decidedAt }), start).state,
    ).toBe("invalid");
  },
);
function setup() {
  vi.useFakeTimers();
  vi.setSystemTime(start);
  const store = new Map<string, string>();
  const location = {
    origin: analyticsOrigin,
    hostname: "spiffytool.com",
    pathname: "/",
  };
  const browser = {
    location,
    localStorage: {
      getItem: (key: string) => store.get(key) ?? null,
      setItem: (k: string, v: string) => store.set(k, v),
    },
    dataLayer: [] as unknown[][],
  };
  const script = { onload: null as null | (() => void), remove: vi.fn() };
  const append = vi.fn();
  vi.stubGlobal("window", browser);
  vi.stubGlobal("document", {
    referrer: "",
    createElement: () => script,
    head: { append },
  });
  const adapter = createTagAdapter(
    { "/": { title: "Home" }, "/tools": { title: "Tools" } },
    () => readConsent().state === "accepted",
  );
  const commands = () => browser.dataLayer.map((c) => Array.from(c));
  return { adapter, script, append, store, location, commands, browser };
}
it("requires explicit renewal and keeps the stored deadline fixed", () => {
  const { store, adapter, append } = setup();
  adapter.synchronize();
  expect(append).not.toHaveBeenCalled();
  saveConsent("accepted");
  const raw = store.get(consentKey);
  vi.setSystemTime(end - 1);
  adapter.synchronize();
  expect(store.get(consentKey)).toBe(raw);
  vi.setSystemTime(end);
  expect(readConsent().state).toBe("expired");
  expect(saveConsent("accepted")).toEqual({
    state: "accepted",
    expiresAt: consentExpiry(end),
  });
});
it.each(["before", "loading", "event", "route", "withdrawal"])(
  "closes the gate at expiry during %s",
  (phase) => {
    const { adapter, script, append, commands, location, browser } = setup();
    saveConsent("accepted");
    if (phase !== "before") adapter.synchronize();
    const late = script.onload;
    const ready = ["event", "route", "withdrawal"].includes(phase);
    if (ready) late?.();
    vi.setSystemTime(end);
    if (phase === "withdrawal") saveConsent("withdrawn");
    if (phase === "route") location.pathname = "/tools";
    if (phase === "event") adapter.dispatch({ name: "page_view" });
    else if (phase === "loading") late?.();
    else adapter.synchronize();
    expect(append).toHaveBeenCalledTimes(phase === "before" ? 0 : 1);
    if (phase !== "before") {
      expect(script.remove).toHaveBeenCalledTimes(1);
      expect(Reflect.get(browser, "ga-disable-" + analyticsMeasurementId)).toBe(
        true,
      );
    }
    expect(commands().filter((c) => c[0] === "event")).toHaveLength(
      ready ? 1 : 0,
    );
    expect(commands().filter((c) => c[0] === "config")).toHaveLength(
      ready ? 1 : 0,
    );
    if (ready)
      expect(commands().at(-1)).toEqual([
        "consent",
        "update",
        expect.objectContaining({ analytics_storage: "denied" }),
      ]);
    saveConsent("accepted");
    late?.();
    adapter.synchronize();
    expect(commands().filter((c) => c[0] === "event")).toHaveLength(
      ready ? 1 : 0,
    );
  },
);
it("continues scoped cleanup when a cookie write throws", () => {
  setup();
  const writes: string[] = [];
  Object.defineProperty(document, "cookie", {
    set(value: string) {
      writes.push(value);
      throw Error("blocked");
    },
  });
  clearAnalyticsCookies();
  expect(writes).toHaveLength(8);
  expect(new Set(writes.map((v) => v.split("=")[0]))).toEqual(
    new Set([
      "_ga",
      "_ga_" + analyticsMeasurementId.slice(2),
      "spiffytool_analytics_ga",
      "spiffytool_analytics_ga_" + analyticsMeasurementId.slice(2),
    ]),
  );
});

"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
} from "react";
import { isAnalyticsEligible } from "@/config/analytics";
import { consentKey, readConsent, saveConsent } from "@/lib/analytics/consent";
import type { ConsentState, Decision } from "@/lib/analytics/consent";
import type { RouteCatalog } from "@/lib/analytics/events";
import {
  clearAnalyticsCookies,
  createTagAdapter,
} from "@/lib/analytics/google-tag";

const Preferences = createContext<
  ((trigger: HTMLButtonElement) => void) | null
>(null);

export function PrivacyPreferencesButton() {
  const open = useContext(Preferences);
  if (!open) return null;
  return (
    <button
      type="button"
      className="analytics-preferences-link"
      onClick={(event) => open(event.currentTarget)}
    >
      Privacy Preferences
    </button>
  );
}

export function AnalyticsProvider({
  children,
  catalog,
  mode,
  enabled,
}: {
  children: React.ReactNode;
  catalog?: RouteCatalog;
  mode: string;
  enabled?: string;
}) {
  const pathname = usePathname();
  const [state, setState] = useState<ConsentState>("ineligible");
  const [editing, setEditing] = useState(false);
  const runtime = useRef<ReturnType<typeof createTagAdapter> | null>(null);
  const region = useRef<HTMLElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const localDenial = useRef(false);
  const refresh = useRef<() => void>(() => {});

  useLayoutEffect(() => {
    const eligible = () =>
      isAnalyticsEligible(mode, enabled, window.location.origin);
    if (!catalog || !eligible()) return;

    const allowed = () => {
      if (
        eligible() &&
        !localDenial.current &&
        readConsent().state === "accepted"
      )
        return true;
      // A dispatch or loader callback can beat the deadline timer.
      queueMicrotask(() => refresh.current());
      return false;
    };
    const adapter = (runtime.current ??= createTagAdapter(catalog, allowed));
    let timer: number | undefined;
    let channel: BroadcastChannel | undefined;
    try {
      channel = new BroadcastChannel(consentKey);
    } catch {
      /* Storage events and local deadlines remain active. */
    }
    let expired = false;
    const sync = () => {
      window.clearTimeout(timer);
      const saved = readConsent();
      const current = localDenial.current ? "unavailable" : saved.state;
      if (current !== "accepted") {
        adapter.stop();
        clearAnalyticsCookies();
        if (current === "expired" && !expired) channel?.postMessage("refresh");
      }
      expired = current === "expired";
      setState(current);
      if ("expiresAt" in saved && saved.expiresAt) {
        timer = window.setTimeout(
          sync,
          Math.min(2_147_483_647, Math.max(1, saved.expiresAt - Date.now())),
        );
      }
      if (current === "accepted") adapter.synchronize();
    };
    if (channel) channel.onmessage = sync;
    window.addEventListener("focus", sync);
    refresh.current = sync;
    sync();
    const onStorage = (event: StorageEvent) => {
      if (event.key === consentKey || event.key === null) sync();
    };
    window.addEventListener("storage", onStorage);
    window.addEventListener("pageshow", sync);
    window.addEventListener("popstate", sync);
    document.addEventListener("visibilitychange", sync);
    return () => {
      window.clearTimeout(timer);
      channel?.close();
      window.removeEventListener("focus", sync);
      adapter.stop();
      runtime.current = null;
      refresh.current = () => {};
      window.removeEventListener("storage", onStorage);
      window.removeEventListener("pageshow", sync);
      window.removeEventListener("popstate", sync);
      document.removeEventListener("visibilitychange", sync);
    };
  }, [catalog, enabled, mode]);

  useLayoutEffect(() => {
    refresh.current();
  }, [pathname]);

  useEffect(() => {
    if (editing) region.current?.focus();
  }, [editing]);

  const open = useCallback((button: HTMLButtonElement) => {
    refresh.current();
    trigger.current = button;
    setEditing(true);
    region.current?.focus();
  }, []);

  function close() {
    setEditing(false);
    trigger.current?.focus();
  }

  function decide(decision: Decision) {
    if (decision !== "accepted") {
      localDenial.current = true;
      runtime.current?.stop();
      clearAnalyticsCookies();
    }
    const saved = saveConsent(decision);
    localDenial.current = saved.state === "unavailable";
    refresh.current();
    if (!localDenial.current) close();
  }

  const show =
    state !== "ineligible" &&
    (editing ||
      ["undecided", "invalid", "expired", "unavailable"].includes(state));

  return (
    <Preferences.Provider value={state === "ineligible" ? null : open}>
      {children}
      {show && (
        <section
          className="analytics-banner"
          aria-labelledby="analytics-banner-title"
          ref={region}
          tabIndex={-1}
          onKeyDown={(event) => {
            if (event.key === "Escape" && editing) close();
          }}
        >
          <div className="analytics-banner-copy">
            <h2 id="analytics-banner-title">Your privacy choices</h2>
            <p>
              We use optional Google Analytics cookies to understand how
              visitors use our website and improve SpiffyTool. You can use all
              our tools without accepting analytics.
            </p>
            <p>You can change your choice anytime in Privacy Preferences.</p>
            <Link href="/privacy-policy">Privacy Policy</Link>
            {state === "unavailable" && (
              <p role="status">
                Your browser could not save your choice. Analytics is off.
              </p>
            )}
          </div>
          <div className="analytics-banner-actions">
            <button
              type="button"
              className="btn"
              onClick={() =>
                decide(state === "accepted" ? "withdrawn" : "rejected")
              }
            >
              {state === "accepted"
                ? "Withdraw analytics consent"
                : "Reject analytics"}
            </button>
            {state !== "accepted" && (
              <button
                type="button"
                className="btn"
                onClick={() => decide("accepted")}
              >
                Allow analytics
              </button>
            )}
            {editing && (
              <button type="button" className="btn" onClick={close}>
                Close preferences
              </button>
            )}
          </div>
        </section>
      )}
    </Preferences.Provider>
  );
}

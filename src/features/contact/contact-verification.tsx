"use client";

import Script from "next/script";
import { useCallback, useEffect, useRef, useState } from "react";
import { CONTACT_ACTION } from "@/lib/contact/contact";

type Turnstile = {
  render(
    container: HTMLElement,
    options: {
      sitekey: string;
      action: string;
      size: "flexible" | "compact";
      "response-field": false;
      callback: (token: string) => void;
      "error-callback": () => boolean;
      "expired-callback": () => void;
      "timeout-callback": () => void;
    },
  ): string;
  remove(id: string): void;
  reset(id: string): void;
};

function api() {
  return (window as Window & { turnstile?: Turnstile }).turnstile;
}

export function ContactVerification({
  siteKey,
  onToken,
}: {
  siteKey: string;
  onToken: (token: string) => void;
}) {
  const container = useRef<HTMLDivElement>(null);
  const widget = useRef<string>(null);
  const [ready, setReady] = useState(false);
  const [error, setError] = useState("");

  const fail = useCallback(
    (message: string) => {
      onToken("");
      setError(message);
    },
    [onToken],
  );

  useEffect(() => {
    if (!ready || !container.current) return;
    const turnstile = api();
    try {
      if (!turnstile) throw new Error("Turnstile API unavailable");
      const id = turnstile.render(container.current, {
        sitekey: siteKey,
        action: CONTACT_ACTION,
        size: container.current.clientWidth < 300 ? "compact" : "flexible",
        "response-field": false,
        callback(token) {
          setError("");
          onToken(token);
        },
        "error-callback"() {
          fail("The security check could not complete. Please try again.");
          return true;
        },
        "expired-callback"() {
          fail("The security check expired. Please try again.");
        },
        "timeout-callback"() {
          fail("The security check timed out. Please try again.");
        },
      });
      widget.current = id;
      return () => {
        turnstile.remove(id);
        widget.current = null;
      };
    } catch {
      const notification = window.setTimeout(() => {
        fail(
          "The security check could not start. Reload the page to try again.",
        );
      }, 0);
      return () => window.clearTimeout(notification);
    }
  }, [ready, siteKey, onToken, fail]);

  return (
    <div className="contact-field">
      <Script
        src="https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit"
        onReady={() => setReady(true)}
        onError={() =>
          fail(
            "The security check could not load. Reload the page to try again.",
          )
        }
      />
      <div
        ref={container}
        role="group"
        aria-label="Contact form security check"
      />
      {error && (
        <p className="contact-notice" role="status">
          {error}
        </p>
      )}
      {error && ready && (
        <button
          className="btn"
          type="button"
          onClick={() => {
            if (!widget.current) {
              window.location.reload();
              return;
            }
            api()?.reset(widget.current);
            setError("");
          }}
        >
          Retry security check
        </button>
      )}
    </div>
  );
}

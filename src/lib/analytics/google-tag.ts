import {
  analyticsMeasurementId,
  analyticsOrigin,
} from "../../config/analytics";
import {
  eventPayload,
  pageContext,
  resolvePage,
  safeLandingReferrer,
} from "./events";
import type { AnalyticsEvent, RouteCatalog } from "./events";

const denied = {
  analytics_storage: "denied",
  ad_storage: "denied",
  ad_user_data: "denied",
  ad_personalization: "denied",
};
const disableKey = `ga-disable-${analyticsMeasurementId}` as const;
// Initial lifetime only. Stream expiry can advance independently of consent.
const cookieSettings = {
  cookie_prefix: "spiffytool_analytics",
  cookie_domain: "none",
  cookie_path: "/",
  cookie_expires: 15_552_000,
  cookie_update: false,
  cookie_flags: "Secure;SameSite=Lax",
};

const streamCookieName = `_ga_${analyticsMeasurementId.slice(2)}`;
const analyticsCookieNames = [
  "_ga",
  streamCookieName,
  cookieSettings.cookie_prefix + "_ga",
  cookieSettings.cookie_prefix + streamCookieName,
];

type TagWindow = Window & {
  [disableKey]?: boolean;
  dataLayer?: unknown[];
  gtag?: (...args: unknown[]) => void;
};

export function clearAnalyticsCookies() {
  if (window.location.origin !== analyticsOrigin) return;
  for (const name of analyticsCookieNames) {
    const expired = `${name}=; Max-Age=0; Path=/; Secure; SameSite=Lax`;
    for (const suffix of ["", `; Domain=${window.location.hostname}`]) {
      try {
        document.cookie = expired + suffix;
      } catch {
        /* Browser policy can block individual deletions. */
      }
    }
  }
}

export function createTagAdapter(
  catalog: RouteCatalog,
  allowed: () => boolean,
) {
  const browser: TagWindow = window;
  const landingReferrer = safeLandingReferrer(document.referrer);
  let script: HTMLScriptElement | undefined;
  let ready = false;
  let stopped = false;
  let lastPage: string | undefined;
  let referrer = landingReferrer;

  function currentPage() {
    return resolvePage(catalog, browser.location.pathname);
  }

  function stop() {
    if (!script || stopped) return;
    const granted = ready;
    stopped = true;
    ready = false;
    browser[disableKey] = true;
    // Cancel pending initialization. Executed third-party code stays in the document.
    script.onload = null;
    script.onerror = null;
    script.remove();
    if (granted) browser.gtag?.("consent", "update", denied);
  }

  function dispatch(event: AnalyticsEvent) {
    const page = currentPage();
    if (!allowed()) return stop();
    if (!ready || stopped || !page || page.path !== lastPage) return;
    const payload = eventPayload(event, page, referrer);
    if (payload)
      browser.gtag?.("event", payload.name, {
        ...payload.params,
        send_to: analyticsMeasurementId,
      });
  }

  function synchronize() {
    const page = currentPage();
    if (!allowed() || !page) {
      stop();
      return;
    }
    if (stopped) return;
    if (ready) {
      if (lastPage === page.path) return;
      referrer = landingReferrer;
      if (lastPage) {
        const previous = resolvePage(catalog, lastPage);
        if (previous) referrer = pageContext(previous, "").page_location;
      }
      lastPage = page.path;
      browser.gtag?.("set", pageContext(page, referrer));
      dispatch({ name: "page_view" });
      return;
    }
    if (script || browser.gtag || browser.dataLayer?.length) return;

    // Queue policy only. Measurement and the consent grant wait for a current eligible route.
    browser[disableKey] = true;
    browser.dataLayer ??= [];
    browser.gtag = function () {
      // Google's command queue expects the arguments object used by the tag snippet.
      // eslint-disable-next-line prefer-rest-params
      browser.dataLayer?.push(arguments);
    };
    browser.gtag?.("consent", "default", denied);
    browser.gtag?.("set", {
      ...cookieSettings,
      ...pageContext(page, landingReferrer),
      send_page_view: false,
    });
    script = document.createElement("script");
    script.async = true;
    script.referrerPolicy = "no-referrer";
    script.src = `https://www.googletagmanager.com/gtag/js?id=${analyticsMeasurementId}`;
    script.onload = () => {
      const activePage = currentPage();
      if (stopped || !allowed() || !activePage) {
        stop();
        return;
      }
      const context = pageContext(activePage, landingReferrer);
      if (page.path !== activePage.path) browser.gtag?.("set", context);
      if (!allowed()) return stop();
      browser[disableKey] = false;
      browser.gtag?.("consent", "update", {
        ...denied,
        analytics_storage: "granted",
      });
      browser.gtag?.("js", new Date());
      browser.gtag?.("config", analyticsMeasurementId, {
        ...context,
        send_page_view: false,
        allow_google_signals: false,
        allow_ad_personalization_signals: false,
        ...cookieSettings,
      });
      ready = true;
      synchronize();
    };
    script.onerror = stop;
    if (!allowed()) return stop();
    document.head.append(script);
  }

  return { synchronize, stop, dispatch };
}

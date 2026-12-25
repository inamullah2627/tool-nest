import { destinationHint } from "./checks.mjs";

export function capture(apex, summary, record) {
  const tabs = new Map(), active = new Map(), pairs = new Map();
  let sequence = 0;
  const tab = page => {
    if (!page) return null;
    if (!tabs.has(page)) tabs.set(page, tabs.size + 1);
    return tabs.get(page);
  };
  function pair(side, page, method, url, id) {
    // Exact URL stays in memory only. Match either event order, FIFO per tab.
    const key = JSON.stringify([tab(page), method, url]);
    const queue = pairs.get(key) ?? [];
    if (queue.length && queue[0].side !== side) {
      record({ disposition: "request-link", ...queue.shift().fields, ...id });
      if (!queue.length) pairs.delete(key);
    } else {
      queue.push({ side, fields: id });
      pairs.set(key, queue);
    }
  }
  function attach(session, page) {
    const frames = new Map();
    const source = url => url?.startsWith(apex + "/_next/") ? "app-bundle" :
      url?.startsWith(apex + "/") ? "app-document" :
      url?.startsWith("https://www.googletagmanager.com/") ? "google-tag" : "other";
    const key = id => tab(page) + "/" + id;
    function end(event, result) {
      const item = active.get(key(event.requestId));
      if (!item) return;
      active.delete(key(event.requestId));
      record({ disposition: result, trace: item.trace, browserMonotonicTime: event.timestamp,
        elapsedMs: Math.round(1000 * (event.timestamp - item.start)), observedAt: Date.now() });
    }
    session.on("Network.loadingFailed", e => end(e, "browser-failed"));
    session.on("Network.loadingFinished", e => end(e, "browser-finished"));
    session.on("Network.requestWillBeSent", e => {
      if (e.redirectResponse) end(e, "browser-redirect");
      const url = URL.parse(e.request.url);
      if (!url || url.origin === apex || !/^https?:$/.test(url.protocol)) return;
      const trace = ++sequence;
      active.set(key(e.requestId), { trace, start: e.timestamp });
      if (e.frameId && !frames.has(e.frameId)) frames.set(e.frameId, frames.size + 1);
      const info = summary(url);
      const initiator = e.initiator ?? {};
      record({ disposition: "browser-initiator", trace, tab: tab(page),
        frame: frames.get(e.frameId) ?? null, resourceType: e.type ?? null,
        ...(info.destination === "other" ? destinationHint(url.hostname) : info),
        initiator: initiator.type ?? null, source: source(initiator.url),
        stack: initiator.stack?.callFrames?.slice(0, 8).map(f => ({
          source: source(f.url), line: f.lineNumber, column: f.columnNumber,
        })) ?? [], browserMonotonicTime: e.timestamp, wallMs: e.wallTime * 1000 });
      pair("browser", page, e.request.method, url.href, { trace });
    });
  }
  return { tab, attach, pair, active, pairs };
}

export function reconcile(rows) {
  const ids = name => rows.filter(r => r.disposition === name).map(r => r.id);
  const same = (a,b) => new Set(a).size === a.length && a.length === b.length &&
    new Set(b).size === b.length && a.every(id => b.includes(id));
  const traces = name => rows.filter(r => r.disposition === name).map(r => r.trace);
  const starts = ids("forward-start");
  const replies = [...ids("google-response"), ...ids("upstream-error")];
  return same(ids("attempted"), [...ids("blocked"), ...starts, ...ids("offline-mock-tag"),
    ...ids("offline-mock-measurement")]) && same(starts, replies) &&
    same(ids("attempted"), ids("request-link")) &&
    same(traces("browser-initiator"), traces("request-link")) &&
    same(traces("browser-initiator"), [...traces("browser-failed"), ...traces("browser-finished"), ...traces("browser-redirect")]);
}

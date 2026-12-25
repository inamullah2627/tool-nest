import test from "node:test";
import assert from "node:assert/strict";
import { EventEmitter } from "node:events";
import { capture, reconcile } from "./diagnostic.mjs";

test("unknown destinations on two tabs correlate in either event order without raw fields", () => {
  const rows = [];
  const apex = "https://example.invalid";
  const monitor = capture(apex, () => ({ destination: "other", endpoint: null }), row => rows.push(row));
  const url = "https://private.invalid/unlisted?secret=hidden";
  for (const id of [1, 2]) {
    const page = {};
    const session = new EventEmitter();
    monitor.attach(session, page);
    const route = () => monitor.pair("route", page, "GET", url, { id });
    if (id === 1) route();
    session.emit("Network.requestWillBeSent", {
      requestId: "same", frameId: "private-frame", type: "Image", timestamp: 10, wallTime: 100,
      request: { url, method: "GET" },
      initiator: { type: "script", stack: { callFrames: [{ url: apex + "/_next/private.js" }] } },
    });
    if (id === 2) route();
    session.emit("Network.loadingFailed", { requestId: "same", timestamp: 10.125 });
    rows.push({ disposition: "attempted", id }, { disposition: "blocked", id });
  }
  assert.doesNotMatch(JSON.stringify(rows), /private|secret|hidden|unlisted/);
  const starts = rows.filter(r => r.disposition === "browser-initiator");
  assert.deepEqual(starts.map(r => r.tab), [1,2]);
  assert.equal(starts[0].stack[0].source, "app-bundle");
  assert.equal(starts[0].hostToken, starts[1].hostToken);
  assert.equal(rows.find(r => r.disposition === "browser-failed").elapsedMs, 125);
  assert(reconcile(rows));
  assert(!reconcile(rows.slice(0,-1)));
  assert(!reconcile([...rows, rows.at(-1)]));
  assert(!reconcile(rows.filter(r => r.disposition !== "browser-failed")));
});

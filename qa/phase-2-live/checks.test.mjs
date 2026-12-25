import test from "node:test";
import assert from "node:assert/strict";
import { checkFrame, validate, destinationHint, readConsent } from "./checks.mjs";
import { runInNewContext } from "node:vm";

const value = { decidedAt: 990, expiresAt: 10000 };
function run(queue, read, withdraw = false) {
  let time = 0, armed = true;
  return checkFrame(() => ({ evaluate(fn) {
    if (fn !== readConsent) { time += queue; return true; }
    time += read;
    if (withdraw) armed = false;
    return value;
  }}), () => armed, {}, () => time, () => 1000 + time);
}
test("delayed dispatch and fresh read within total budget", async () => {
  assert.equal(await run(1400, 15), "current");
  assert.equal(await run(1999, 1), "unavailable");
});
test("stale result and exact boundary", async () => {
  assert.equal(await run(0, 499), "current");
  assert.equal(await run(0, 500), "stale");
  assert.equal(validate(value, 1000, 1500, 2), "stale");
});
test("future broker observation and future decision", () => {
  assert.equal(validate(value, 1001, 1000, 1), "future");
  assert.equal(validate({...value, decidedAt:1001}, 999, 1000, 1), "future");
});
test("browser clock ahead, future decision and withdrawn storage", () => {
  function sample(decision, decidedAt) {
    return runInNewContext("("+readConsent.toString()+")()", {
      Date: {now:()=>1003}, localStorage:{getItem:()=>JSON.stringify({...value, version:2, decision, decidedAt})}
    });
  }
  assert.equal(validate(sample("accepted",990),995,1000,5),"current");
  assert.equal(sample("accepted",1004),false);
  assert.equal(sample("withdrawn",990),false);
});
test("withdrawal during evaluation invalidates accepted sample", async () => {
  assert.equal(await run(0, 10, true), "gate-closed");
  assert.equal(await checkFrame(()=>{throw Error()},()=>true), "unavailable");
});
test("unknown hosts correlate privately without raw labels", () => {
  const host = "secret.example.test";
  assert.deepEqual(destinationHint(host),destinationHint(host));
  assert.equal(JSON.stringify(destinationHint(host)).includes("secret"),false);
  assert.notEqual(destinationHint(host).hostToken,destinationHint("other").hostToken);
});

import { appendFileSync, closeSync, fsyncSync, openSync } from "node:fs";

export function createJournal(path) {
  const fd = openSync(path, "wx");
  const counts = {};
  let closed = false;
  return {
    counts,
    record(fields) {
      if (closed) return;
      appendFileSync(fd, JSON.stringify({ timestamp: new Date().toISOString(), ...fields }) + "\n");
      counts[fields.disposition] = (counts[fields.disposition] ?? 0) + 1;
      if (fields.disposition === "snapshot") fsyncSync(fd);
    },
    flush() { if (!closed) fsyncSync(fd); },
    close() {
      if (closed) return;
      fsyncSync(fd);
      closed = true;
      closeSync(fd);
    },
  };
}

export async function within(work, timeoutMs) {
  let timer;
  try {
    return await Promise.race([
      Promise.resolve().then(work).then((value) => ({ done: true, value }), () => ({ done: false })),
      new Promise((resolve) => { timer = setTimeout(() => resolve({ done: false }), timeoutMs); }),
    ]);
  } finally {
    clearTimeout(timer);
  }
}

export async function drain(pending, timeoutMs) {
  const deadline = Date.now() + timeoutMs;
  while (pending.size && Date.now() < deadline) {
    await new Promise((resolve) => setTimeout(resolve, Math.min(25, Math.max(0, deadline - Date.now()))));
  }
  const unfinished = [...pending.keys()];
  for (const controller of pending.values()) controller.abort();
  return unfinished;
}

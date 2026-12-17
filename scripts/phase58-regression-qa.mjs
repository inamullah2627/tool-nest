import { spawn } from "node:child_process";
import { mkdir, writeFile } from "node:fs/promises";

// Run existing browser suites unchanged, collecting failures without hiding later checks.
const suites = process.argv.slice(2);
if (!suites.length) throw new Error("Pass script basenames to run.");
await mkdir("qa/phase58", { recursive: true });
const results = [];
for (const suite of suites) {
  if (!/^[a-z0-9-]+$/.test(suite)) throw new Error("Invalid suite name");
  const result = await new Promise((resolve) => {
    const started = Date.now();
    const child = spawn(process.execPath, [`scripts/${suite}.mjs`], {
      env: {
        ...process.env,
        BASE_URL: "http://127.0.0.1:3000",
        QA_BASE_URL: "http://127.0.0.1:3000",
      },
      windowsHide: true,
    });
    let log = "";
    child.stdout.on("data", (chunk) => {
      log += chunk;
    });
    child.stderr.on("data", (chunk) => {
      log += chunk;
    });
    const timer = setTimeout(() => child.kill(), 600_000);
    child.on("error", (error) => {
      log += String(error);
    });
    child.on("close", (code, signal) => {
      clearTimeout(timer);
      resolve({
        suite,
        code,
        signal,
        seconds: (Date.now() - started) / 1000,
        log,
      });
    });
  });
  await writeFile(`qa/phase58/${suite}.log`, result.log);
  const summary = {
    suite: result.suite,
    code: result.code,
    signal: result.signal,
    seconds: result.seconds,
  };
  results.push(summary);
  await writeFile(
    `qa/phase58/suites-${suites[0]}.json`,
    JSON.stringify(results, null, 2),
  );
  console.log(JSON.stringify(summary));
}
if (results.some((result) => result.code !== 0)) process.exitCode = 1;

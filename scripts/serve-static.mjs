import { createServer } from "node:http";
import { readFile } from "node:fs/promises";
import { extname, resolve, sep } from "node:path";

const root = resolve("out");
const fallback = await readFile(resolve(root, "404.html"));
const types = {
  ".html": "text/html; charset=utf-8",
  ".txt": "text/plain; charset=utf-8",
  ".xml": "application/xml; charset=utf-8",
  ".js": "text/javascript",
  ".mjs": "text/javascript",
  ".css": "text/css",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".webp": "image/webp",
  ".ico": "image/x-icon",
  ".woff2": "font/woff2",
  ".wasm": "application/wasm",
};

createServer(async (request, response) => {
  let pathname;
  try {
    pathname = decodeURIComponent(
      new URL(request.url, "http://localhost").pathname,
    );
  } catch {
    response.writeHead(400).end();
    return;
  }

  if (request.method !== "GET" && request.method !== "HEAD") {
    response.writeHead(405, { Allow: "GET, HEAD" }).end();
    return;
  }

  const route = pathname.replace(/\/$/, "") || "/index";
  const path = resolve(root, `.${route}${extname(route) ? "" : ".html"}`);
  if (path.startsWith(`${root}${sep}`)) {
    try {
      const file = await readFile(path);
      response.writeHead(200, {
        "Content-Type": types[extname(path)] ?? "application/octet-stream",
      });
      response.end(file);
      return;
    } catch (error) {
      if (!["ENOENT", "ENOTDIR", "EISDIR"].includes(error.code)) {
        response.writeHead(500).end();
        return;
      }
    }
  }

  response.writeHead(404, { "Content-Type": types[".html"] }).end(fallback);
}).listen(Number(process.env.PORT ?? 3000), "127.0.0.1", function () {
  console.log(`Serving out/ at http://127.0.0.1:${this.address().port}`);
});

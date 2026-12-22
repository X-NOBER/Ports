/**
 * Zero-dependency static server for Kuro Bisu.
 *
 *   node serve.mjs            -> http://127.0.0.1:8080
 *   node serve.mjs 3000       -> http://127.0.0.1:3000
 *   node serve.mjs 0.0.0.0 8080   -> also reachable from other devices on the LAN
 *
 * Unlike `python -m http.server`, this sets the right MIME types for woff/webp and
 * honours HTTP Range requests, so browsers can start, seek and loop the reels.
 */
import http from "node:http";
import fs from "node:fs";
import path from "node:path";
import os from "node:os";
import { fileURLToPath } from "node:url";

const root = path.dirname(fileURLToPath(import.meta.url));
const args = process.argv.slice(2);
const host = args.length > 1 ? args[0] : "127.0.0.1";
const port = Number(args.length > 1 ? args[1] : args[0] ?? 8080);

const MIME = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".mjs": "text/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".md": "text/markdown; charset=utf-8",
  ".txt": "text/plain; charset=utf-8",
  ".woff": "font/woff",
  ".woff2": "font/woff2",
  ".png": "image/png",
  ".webp": "image/webp",
  ".jpg": "image/jpeg",
  ".svg": "image/svg+xml",
  ".ico": "image/x-icon",
  ".mp4": "video/mp4",
  ".webm": "video/webm",
  ".mp3": "audio/mpeg",
};

/** Directories that are development-only and should not be browsed or served. */
const HIDDEN = new Set(["node_modules", "repos", "src", "tests", "licenses"]);

function resolveFile(pathname) {
  let decoded;
  try {
    decoded = decodeURIComponent(pathname);
  } catch {
    return null;
  }
  const relative = decoded.replace(/^\/+/, "");
  if (relative === "") return path.join(root, "index.html");
  const first = relative.split(/[\\/]/)[0];
  if (HIDDEN.has(first)) return null;
  // The dev server only needs the site itself, not its own launcher or npm metadata.
  if (["serve.mjs", "package.json", "package-lock.json", "tsconfig.json", "build.mjs"].includes(first)) return null;
  const file = path.resolve(root, relative);
  if (file !== root && !file.startsWith(root + path.sep)) return null;
  return file;
}

function logStatus(status, pathname, bytes) {
  const stamp = new Date().toTimeString().slice(0, 8);
  console.log(`${stamp}  ${status}  ${pathname}${bytes != null ? `  (${bytes} B)` : ""}`);
}

const server = http.createServer((req, res) => {
  if (req.method !== "GET" && req.method !== "HEAD") {
    res.writeHead(405, { Allow: "GET, HEAD", "Content-Type": "text/plain" }).end("Method not allowed");
    return;
  }
  const url = new URL(req.url ?? "/", "http://localhost");
  const pathname = url.pathname;

  if (pathname === "/favicon.ico") {
    res.writeHead(204).end();
    return;
  }

  let file = resolveFile(pathname);
  if (!file || !fs.existsSync(file)) {
    res.writeHead(404, { "Content-Type": "text/plain; charset=utf-8" }).end("404 — not found");
    logStatus(404, pathname);
    return;
  }
  // "/" and "/some-dir/" resolve to a directory; serve its index.html when present,
  // otherwise refuse instead of listing the folder.
  for (let depth = 0; depth < 4 && fs.statSync(file).isDirectory(); depth++) {
    file = path.join(file, "index.html");
    if (!fs.existsSync(file)) {
      res.writeHead(403, { "Content-Type": "text/plain; charset=utf-8" }).end("Directory listing is off");
      logStatus(403, pathname);
      return;
    }
  }
  if (fs.statSync(file).isDirectory()) {
    res.writeHead(403, { "Content-Type": "text/plain; charset=utf-8" }).end("Directory listing is off");
    logStatus(403, pathname);
    return;
  }

  const stat = fs.statSync(file);
  const type = MIME[path.extname(file).toLowerCase()] ?? "application/octet-stream";
  const headers = {
    "Content-Type": type,
    "Accept-Ranges": "bytes",
    "Cache-Control": "no-cache",
    "Last-Modified": stat.mtime.toUTCString(),
  };

  // Range requests (video seeking, audio scrubbing). Single range only.
  const range = req.headers.range;
  if (range && stat.size > 0) {
    const match = /^bytes=(\d*)-(\d*)$/.exec(range.trim());
    if (!match) {
      res.writeHead(416, { ...headers, "Content-Range": `bytes */${stat.size}` }).end();
      return;
    }
    let start;
    let end;
    if (match[1] === "" && match[2] === "") {
      res.writeHead(416, { ...headers, "Content-Range": `bytes */${stat.size}` }).end();
      return;
    }
    if (match[1] === "") {
      // Suffix range: last N bytes.
      const suffix = Number(match[2]);
      start = Math.max(0, stat.size - suffix);
      end = stat.size - 1;
    } else {
      start = Number(match[1]);
      end = match[2] === "" ? stat.size - 1 : Math.min(Number(match[2]), stat.size - 1);
    }
    if (start > end || start >= stat.size) {
      res.writeHead(416, { ...headers, "Content-Range": `bytes */${stat.size}` }).end();
      return;
    }
    res.writeHead(206, {
      ...headers,
      "Content-Range": `bytes ${start}-${end}/${stat.size}`,
      "Content-Length": end - start + 1,
    });
    logStatus(206, pathname, end - start + 1);
    if (req.method === "HEAD") res.end();
    else fs.createReadStream(file, { start, end }).pipe(res);
    return;
  }

  res.writeHead(200, { ...headers, "Content-Length": stat.size });
  logStatus(200, pathname, stat.size);
  if (req.method === "HEAD") res.end();
  else fs.createReadStream(file).pipe(res);
});

// A browser closing a tab mid-video aborts the socket; that is normal, not an error.
server.on("clientError", (_error, socket) => socket.destroy());

server.on("error", (error) => {
  if (error.code === "EADDRINUSE") {
    console.error(`Port ${port} is already in use. Try: node serve.mjs ${port + 1}`);
  } else {
    console.error(error);
  }
  process.exit(1);
});

server.listen(port, host, () => {
  console.log(`Kuro Bisu running at http://${host === "0.0.0.0" ? "localhost" : host}:${port}/`);
  if (host === "0.0.0.0") {
    for (const entries of Object.values(os.networkInterfaces())) {
      for (const entry of entries ?? []) {
        if (entry.family === "IPv4" && !entry.internal) {
          console.log(`  on your network: http://${entry.address}:${port}/`);
        }
      }
    }
  }
  console.log("Press Ctrl+C to stop.");
});

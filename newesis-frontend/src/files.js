// The files of public/: listed once at the start, so a request can only get
// one of them.
import { createHash } from "node:crypto";
import { createReadStream, readFileSync, readdirSync, statSync } from "node:fs";
import { fileURLToPath } from "node:url";
import path from "node:path";
import zlib from "node:zlib";

const ROOT = fileURLToPath(new URL("../public/", import.meta.url));
const SOCKET_IO = fileURLToPath(
  new URL(
    "../node_modules/socket.io-client/dist/socket.io.esm.min.js",
    import.meta.url,
  ),
);

const TYPES = {
  ".css": "text/css; charset=utf-8",
  ".ico": "image/x-icon",
  ".jpg": "image/jpeg",
  ".js": "text/javascript; charset=utf-8",
  ".mp4": "video/mp4",
  ".png": "image/png",
  ".svg": "image/svg+xml",
  ".webp": "image/webp",
  ".woff2": "font/woff2",
};
const COMPRESSED = new Set([".css", ".js", ".svg"]);

const describe = (file) => {
  const { size, mtime } = statSync(file);
  const extension = path.extname(file);
  const entry = {
    file,
    size,
    type: TYPES[extension],
    modified: mtime.toUTCString(),
  };
  if (COMPRESSED.has(extension)) {
    const body = readFileSync(file);
    entry.body = body;
    entry.br = zlib.brotliCompressSync(body);
    entry.gzip = zlib.gzipSync(body);
  }
  return entry;
};

export const files = new Map(
  readdirSync(ROOT, { recursive: true, withFileTypes: true })
    .filter((item) => item.isFile() && TYPES[path.extname(item.name)])
    .map((item) => {
      const file = path.join(item.parentPath, item.name);
      return [
        `/${path.relative(ROOT, file).split(path.sep).join("/")}`,
        describe(file),
      ];
    }),
);
files.set("/assets/js/socket.io.js", describe(SOCKET_IO));

/** Changes with the styles and the scripts: their addresses never go stale. */
export const version = [...files.values()]
  .filter((entry) => entry.body)
  .reduce((hash, entry) => hash.update(entry.body), createHash("sha256"))
  .digest("hex")
  .slice(0, 10);

/** Safari plays a video only when it can ask for parts of it. */
const rangeOf = (header, size) => {
  const match = /^bytes=(\d*)-(\d*)$/.exec(header || "");
  if (!match || (!match[1] && !match[2])) return null;
  const start = match[1]
    ? Number(match[1])
    : Math.max(0, size - Number(match[2]));
  const end =
    match[1] && match[2] ? Math.min(Number(match[2]), size - 1) : size - 1;
  return start <= end && start < size ? { start, end } : { invalid: true };
};

export const encodingOf = (request) => {
  const accepted = String(request.headers["accept-encoding"] || "");
  return ["br", "gzip"].find((name) =>
    new RegExp(`\\b${name}\\b(?!;\\s*q=0(?:\\.0+)?(?:,|$))`).test(accepted),
  );
};

export const sendFile = (entry, request, response, { versioned }) => {
  const headers = {
    "Content-Type": entry.type,
    "Cache-Control": versioned
      ? "public, max-age=31536000, immutable"
      : "public, max-age=86400",
  };
  if (entry.body) {
    const encoding = encodingOf(request);
    const body = entry[encoding] || entry.body;
    if (encoding) headers["Content-Encoding"] = encoding;
    response.writeHead(200, {
      ...headers,
      Vary: "Accept-Encoding",
      "Content-Length": body.length,
    });
    response.end(request.method === "HEAD" ? undefined : body);
    return;
  }
  headers["Last-Modified"] = entry.modified;
  headers["Accept-Ranges"] = "bytes";
  if (request.headers["if-modified-since"] === entry.modified) {
    response.writeHead(304, headers).end();
    return;
  }
  const range = rangeOf(request.headers.range, entry.size);
  if (range?.invalid) {
    response.writeHead(416, { "Content-Range": `bytes */${entry.size}` }).end();
    return;
  }
  const { start, end } = range || { start: 0, end: entry.size - 1 };
  if (range) headers["Content-Range"] = `bytes ${start}-${end}/${entry.size}`;
  response.writeHead(range ? 206 : 200, {
    ...headers,
    "Content-Length": end - start + 1,
  });
  if (request.method === "HEAD") {
    response.end();
    return;
  }
  const stream = createReadStream(entry.file, { start, end });
  stream.on("error", () => response.destroy());
  response.on("close", () => stream.destroy());
  stream.pipe(response);
};

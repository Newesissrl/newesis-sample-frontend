import http from "node:http";
import zlib from "node:zlib";
import { promisify } from "node:util";
import { pathToFileURL } from "node:url";
import { config } from "./config.js";
import { createStore } from "./content.js";
import { encodingOf, files, sendFile, version } from "./files.js";
import { respond, robots, sitemap } from "./site.js";

const gzip = promisify(zlib.gzip);

const originOf = (address) => (address ? new URL(address).origin : "");

const securityHeaders = ({ apiUrl, wsUrl }) => {
  const api = originOf(apiUrl);
  return {
    "Content-Security-Policy": [
      "default-src 'self'",
      // The design has styles in its elements; there are no scripts in pages.
      "style-src 'self' 'unsafe-inline'",
      `img-src 'self' data: ${api}`,
      `media-src 'self' ${api}`,
      `connect-src 'self' ${api} ${originOf(wsUrl)}`.trim(),
      "frame-src https://www.youtube-nocookie.com",
      "object-src 'none'",
      "base-uri 'none'",
      "form-action 'self'",
      "frame-ancestors 'self'",
    ].join("; "),
    "Referrer-Policy": "strict-origin-when-cross-origin",
    "X-Content-Type-Options": "nosniff",
  };
};

export const createServer = (store, options = config) => {
  const headers = securityHeaders(options);
  const site = { siteUrl: options.siteUrl, wsUrl: options.wsUrl, version };

  const send = async (request, response, { status, type, body, cache }) => {
    const compress = encodingOf(request) && body.length > 1000;
    const bytes = compress ? await gzip(body) : Buffer.from(body);
    response.writeHead(status, {
      "Content-Type": type,
      "Cache-Control": cache,
      "Content-Length": bytes.length,
      Vary: "Accept-Encoding",
      ...(compress && { "Content-Encoding": "gzip" }),
    });
    response.end(request.method === "HEAD" ? undefined : bytes);
  };
  // gzip only: pages are small and change with their contents.
  const encodable = (request) =>
    /\bgzip\b/.test(String(request.headers["accept-encoding"] || ""));

  const handle = async (request, response) => {
    Object.entries(headers).forEach(([name, value]) =>
      response.setHeader(name, value),
    );
    if (request.method !== "GET" && request.method !== "HEAD") {
      response.writeHead(405, { Allow: "GET, HEAD" }).end();
      return;
    }
    let address;
    try {
      // Always this site: an address like //example.com is only a path.
      address = new URL(`http://site${request.url.replace(/^\/+/, "/")}`);
    } catch {
      response.writeHead(400).end();
      return;
    }
    const { pathname } = address;
    if (pathname.startsWith("/probes/")) {
      // Ready only with the contents; alive also when the API is down.
      const contents = pathname === "/probes/ready" ? await store.get() : true;
      response.writeHead(contents ? 200 : 503, {
        "Content-Type": "text/plain",
      });
      response.end(contents ? "ok\n" : "no contents\n");
      return;
    }
    const file = files.get(pathname);
    if (file) {
      sendFile(file, request, response, {
        versioned: address.searchParams.get("v") === version,
      });
      return;
    }
    const reply = (answer) =>
      send(
        encodable(request) ? request : { method: request.method, headers: {} },
        response,
        answer,
      );
    if (pathname === "/robots.txt") {
      await reply({
        status: 200,
        type: "text/plain; charset=utf-8",
        cache: "public, max-age=3600",
        body: robots(options.siteUrl),
      });
      return;
    }
    const contents = await store.get();
    if (pathname === "/sitemap.xml" && contents) {
      await reply({
        status: 200,
        type: "application/xml; charset=utf-8",
        cache: "public, max-age=3600",
        body: sitemap(contents, options.siteUrl),
      });
      return;
    }
    const answer = respond(address, contents, site);
    if (answer.location) {
      response
        .writeHead(answer.status, {
          Location: answer.location,
          "Cache-Control": "public, max-age=3600",
        })
        .end();
      return;
    }
    await reply({
      status: answer.status,
      type: "text/html; charset=utf-8",
      cache: answer.status === 200 ? "public, max-age=60" : "no-store",
      body: answer.body,
    });
  };

  return http.createServer((request, response) => {
    handle(request, response).catch((error) => {
      console.error(`${request.method} ${request.url}:`, error);
      if (response.headersSent) response.destroy();
      else
        response
          .writeHead(500, { "Content-Type": "text/plain" })
          .end("Error\n");
    });
  });
};

if (import.meta.url === pathToFileURL(process.argv[1] || "").href) {
  const store = createStore();
  store.get();
  const server = createServer(store).listen(config.port, () => {
    console.log(
      `Newesis on port ${config.port}, contents from ${config.apiUrl}`,
    );
  });
  for (const signal of ["SIGTERM", "SIGINT"]) {
    process.on(signal, () => {
      server.close(() => process.exit(0));
      server.closeIdleConnections();
      setTimeout(() => process.exit(0), 5000).unref();
    });
  }
}

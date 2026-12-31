import assert from "node:assert/strict";
import { after, before, test } from "node:test";
import http from "node:http";
import { createServer } from "../src/server.js";
import { contents } from "./contents.js";

let server;
let base;
let current = contents();

before(async () => {
  server = createServer(
    { get: async () => current },
    {
      apiUrl: "https://api.example.com",
      wsUrl: "wss://ws.example.com",
      siteUrl: "https://www.newesis.com",
    },
  );
  await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve));
  base = `http://127.0.0.1:${server.address().port}`;
});
after(() => server.close());

/** Without fetch, that would clean the address. */
const raw = (path) =>
  new Promise((resolve, reject) => {
    http
      .get(
        { host: "127.0.0.1", port: server.address().port, path },
        (response) => {
          response.resume();
          resolve(response);
        },
      )
      .on("error", reject);
  });

test("only files of public/ are sent", async () => {
  assert.equal((await raw("/favicon.ico")).statusCode, 200);
  for (const path of [
    "/../package.json",
    "/assets/../../package.json",
    "/..%2fpackage.json",
  ]) {
    assert.equal((await raw(path)).statusCode, 404, path);
  }
});

test("an address with two slashes stays on this site", async () => {
  const response = await raw("//example.com/");
  assert.equal(response.statusCode, 301);
  assert.equal(response.headers.location, "/example.com");
});

test("a video in parts", async () => {
  const video = `${base}/assets/video/newesis-corporate-video.mp4`;
  const ask = (Range) => fetch(video, { headers: { Range } });
  const part = await ask("bytes=2-5");
  assert.equal(part.status, 206);
  assert.match(part.headers.get("content-range"), /^bytes 2-5\/\d+$/);
  assert.equal((await part.arrayBuffer()).byteLength, 4);
  assert.equal((await ask("bytes=999999999-")).status, 416);
});

test("pages have a policy without scripts of others", async () => {
  const response = await fetch(base);
  const policy = response.headers.get("content-security-policy");
  assert.match(policy, /default-src 'self'/);
  assert.match(
    policy,
    /connect-src 'self' https:\/\/api\.example\.com wss:\/\/ws\.example\.com/,
  );
  assert.match(await response.text(), /Be Professional/);
});

test("only reads", async () => {
  assert.equal((await fetch(base, { method: "POST" })).status, 405);
  assert.equal((await fetch(base, { method: "HEAD" })).status, 200);
});

test("ready only with contents, alive without", async () => {
  assert.equal((await fetch(`${base}/probes/ready`)).status, 200);
  current = null;
  assert.equal((await fetch(`${base}/probes/ready`)).status, 503);
  assert.equal((await fetch(`${base}/probes/health`)).status, 200);
  current = contents();
});

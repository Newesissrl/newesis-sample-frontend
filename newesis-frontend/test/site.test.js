import assert from "node:assert/strict";
import { readdirSync } from "node:fs";
import { test } from "node:test";
import { createStore } from "../src/content.js";
import { respond, sitemap } from "../src/site.js";
import { contents } from "./contents.js";

const all = contents();
const get = (path, from = all) =>
  respond(new URL(`http://site${path}`), from, {
    siteUrl: "https://www.newesis.com",
    wsUrl: "wss://ws.example.com",
    version: "v1",
  });
const slugs = (stories) => stories.map((story) => story.slug);

test("people follow the order of their tags, then the last published", () => {
  assert.deepEqual(slugs(all.en.persons), [
    "first-person",
    "second-person",
    "last-person",
    "rauno-de-pasquale",
  ]);
  assert.equal(all.en.positions.slug, "work-with-us");
});

test("private stories are never shown", () => {
  assert.deepEqual(slugs(all.it.services), ["a-service", "with-media"]);
  assert.equal(get("/story/private-one").status, 404);
});

test("every page answers in both languages", () => {
  for (const base of ["", "/it"]) {
    for (const path of [
      "/projects",
      "/story/first-person",
      "/story/a-service",
      "/story/a-client",
      "/story/a-podcast",
      "/story/a-job",
      "/story/work-with-us",
      "/story/new-kind",
    ]) {
      const { status, body } = get(base + path);
      assert.equal(status, 200, base + path);
      assert.match(body, base ? /<html lang="it">/ : /<html lang="en">/);
      assert.doesNotMatch(body, /undefined|\[object|NaN/);
    }
  }
  assert.equal(get("/").status, 200);
  assert.equal(get("/it").status, 200);
});

test("old addresses go to the new ones", () => {
  const goes = {
    "/?locale=it": "/it",
    "/it/": "/it",
    "/it?locale=en": "/",
    "/about-us.html": "/about-us",
    "/contact-us": "/story/work-with-us#apply",
    "/forms/work-with-us?locale=it": "/it/story/work-with-us#apply",
    "/story/id-a-client": "/story/a-client",
    "/it/story/a-client/": "/it/story/a-client",
  };
  for (const [from, to] of Object.entries(goes)) {
    assert.deepEqual(get(from), { status: 301, location: to }, from);
  }
});

test("a page missing in a language offers the other one", () => {
  const { status, body } = get("/it/story/only-english");
  assert.equal(status, 404);
  assert.match(body, /href="\/story\/only-english"/);
  assert.match(body, /name="robots" content="noindex"/);
  assert.match(
    get("/story/only-english").body,
    /class="lang"[^>]*><a href="\/it"/,
  );
});

test("jobs: facts, lists and the link to the form", () => {
  const { body } = get("/story/a-job");
  assert.match(body, /<dt>Location<\/dt><dd>Turin<\/dd>/);
  assert.match(
    body,
    /<h2>Skills<\/h2><div class="txt"><ul class="li"><li>One<\/li><li>Two<\/li><\/ul>/,
  );
  assert.match(body, /<a href="\/story\/work-with-us#apply">Work with us<\/a>/);
});

test("the form keeps the choice of the visitor", () => {
  const { body } = get("/story/work-with-us");
  assert.match(body, /data-form="form-1" data-ok="Thanks &quot;a lot&quot;"/);
  assert.match(
    body,
    /<option value="Platform Engineer">Platform Engineer<\/option><option value="Architect">Architect<\/option>/,
  );
  assert.match(
    body,
    /I accept the <a href="\/privacy-policy">privacy policy<\/a>/,
  );
});

test("videos start from YouTube only after a click", () => {
  const { body } = get("/story/a-podcast");
  assert.match(body, /data-yt="abcdefghijk"/);
  assert.doesNotMatch(body, /<iframe/);
});

test("images and videos in a story", () => {
  const { body } = get("/story/with-media");
  assert.match(
    body,
    /src="[^"]*\/cdn-cgi\/image\/w=1440,[^"]*\/uploads\/media\/in\.png"/,
  );
  assert.match(body, /in\.png 480w,.*" width="5" height="5" alt="In"/);
  assert.equal(body.match(/data-yt=/g).length, 1);
});

test("images are the ones of the stories, in the shape of their place", () => {
  const { body } = get("/");
  assert.match(
    body,
    /w=880,h=1078,fit=cover,g=0\.5x0\.3,trim=1;2;3;4,format=auto\/uploads\/media\/rauno\.png/,
  );
  assert.match(
    body,
    /background:#000"><img src="[^"]*trim=border,format=auto\/uploads\/media\/A&amp;B\.png"/,
  );
  assert.match(get("/story/new-kind").body, /uploads\/media\/new\.png/);
  assert.doesNotMatch(body, /src="\/assets\/img/);
});

test("the home page has the last published of its videos", () => {
  const { body } = get("/");
  assert.match(body, /<source src="[^"]*\/The%20new%20one\.mp4"/);
  assert.match(body, /poster="[^"]*\/The%20new%20one\.png"/);
  assert.doesNotMatch(body, /Another|Old%20one/);
});

test("the site has no images of the contents", () => {
  const images = readdirSync(new URL("../public/assets/img", import.meta.url));
  assert.ok(images.every((name) => name.startsWith("icon")));
});

test("without contents the site says so", () => {
  const { status, body } = get("/story/a-client", null);
  assert.equal(status, 503);
  assert.match(body, /not available at the moment/);
});

test("the sitemap has only the languages of each page", () => {
  const xml = sitemap(all, "https://www.newesis.com");
  assert.match(
    xml,
    /<loc>https:\/\/www\.newesis\.com\/it\/story\/a-client<\/loc>/,
  );
  assert.doesNotMatch(xml, /\/it\/story\/only-english/);
  assert.doesNotMatch(xml, /private-one/);
});

test("contents stay when the API stops answering", async () => {
  let time = 0;
  let answer = async () => "first";
  const store = createStore(() => answer(), { maxAge: 10, now: () => time });
  assert.equal(await store.get(), "first");
  answer = async () => {
    throw new Error("down");
  };
  const { error } = console;
  console.error = () => {};
  time = 100;
  await store.get();
  await new Promise(setImmediate);
  assert.equal(await store.get(), "first");
  console.error = error;
});

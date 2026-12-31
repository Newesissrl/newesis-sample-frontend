import assert from "node:assert/strict";
import { test } from "node:test";
import {
  createPrinter,
  splitLabel,
  splitSentence,
  textOf,
  toBlocks,
} from "../src/richtext.js";

const text = (value, more) => ({ text: value, ...more });
const p = (...children) => ({ children });
const print = createPrinter((href) =>
  /^(https?|mailto):/.test(href)
    ? { href, external: href.startsWith("http") }
    : null,
);
const htmlOf = (nodes) => print.blocks(toBlocks(nodes)).join("");

test("every line of a paragraph is a paragraph, empty ones disappear", () => {
  assert.equal(
    htmlOf([p(text("One\nTwo\n\n")), p(text("")), p(text(" Three "))]),
    "<p>One</p><p>Two</p><p>Three</p>",
  );
});

test("texts are escaped", () => {
  assert.equal(
    htmlOf([p(text("<img src=x onerror=alert(1)>"))]),
    "<p>&lt;img src=x onerror=alert(1)&gt;</p>",
  );
});

test("a link that isn't an address is only its text", () => {
  const link = {
    type: "link",
    url: "javascript:alert(1)",
    children: [text("here")],
  };
  assert.equal(htmlOf([p(link)]), "<p>here</p>");
});

test("addresses and links in bold", () => {
  assert.equal(
    htmlOf([p(text("write to a@example.com.", { bold: true }))]),
    '<p><strong>write to <a href="mailto:a@example.com">a@example.com</a>.</strong></p>',
  );
});

test("lists: split, nested and out of place", () => {
  const li = (...children) => ({ type: "li", children });
  const ul = (...children) => ({ type: "ul", children });
  const four = '<ul class="li"><li>a</li><li>b</li><li>c</li><li>d</li></ul>';
  assert.equal(
    htmlOf([
      ul(li(p(text("a")))),
      ul(li(ul(text("b")))),
      li(ul(li(text("c")), li(text("d")))),
    ]),
    four,
  );
  assert.equal(
    htmlOf([ul({ type: "h4", children: [text("T")] }, ul(li(text("a"))))]),
    '<h3>T</h3><ul class="li"><li>a</li></ul>',
  );
  assert.equal(
    htmlOf([ul(li(text("a"), ul(li(text("b")))))]),
    '<ul class="li"><li>a<ul class="li"><li>b</li></ul></li></ul>',
  );
});

test("a label and its text, a sentence and the others", () => {
  const runs = [{ text: "Team", bold: true }, { text: ": Platform" }];
  const { label, rest } = splitLabel(runs);
  assert.equal(label, "Team");
  assert.equal(textOf(rest), "Platform");
  assert.equal(splitLabel([{ text: "No label here." }]), null);
  const parts = splitSentence([{ text: "First one. Second one. Third." }]);
  assert.equal(textOf(parts.first), "First one.");
  assert.equal(textOf(parts.rest), "Second one. Third.");
});

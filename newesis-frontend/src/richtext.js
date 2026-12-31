// The rich text of Mzinga as simple blocks, and blocks as HTML.
//
// Editors write lines in one paragraph, empty paragraphs, bold titles... Blocks
// hide these differences from the pages:
//   { type: "p" | "quote", runs }   { type: "h", level, runs }
//   { type: "ul" | "ol", items: [{ runs, blocks }] }   { type: "gap" }
// where a run is { text, bold, italic, code, href }.
import { html, raw } from "./html.js";

/** Without invisible characters and double spaces. */
export const clean = (text) =>
  text.replace(/[\u200b\u2028\ufeff]/g, "").replace(/[ \t\u00a0]+/g, " ");

const MAIL = /[\w.+-]+@[\w-]+(?:\.[\w-]+)+/;
const ADDRESS = new RegExp(`https?://[^\\s<>"]+|${MAIL.source}`, "g");

/** Addresses written as text become links. */
const linked = (run) => {
  if (run.href) return [{ ...run, bare: run.text.trim() === run.href }];
  if (run.code) return [run];
  const runs = [];
  let from = 0;
  for (const match of run.text.matchAll(ADDRESS)) {
    const text = match[0].replace(/[.,;:)]+$/, "");
    runs.push({ ...run, text: run.text.slice(from, match.index) });
    runs.push({
      ...run,
      text,
      href: text.startsWith("http") ? text : `mailto:${text}`,
      bare: true,
    });
    from = match.index + text.length;
  }
  runs.push({ ...run, text: run.text.slice(from) });
  return runs;
};

const isInline = (node) => "text" in node || node.type === "link";

const inline = (nodes, href) =>
  nodes.flatMap((node) => {
    if ("text" in node) {
      return linked({
        text: clean(node.text),
        bold: Boolean(node.bold),
        italic: Boolean(node.italic),
        code: Boolean(node.code),
        href,
      });
    }
    const url =
      node.type === "link"
        ? node.linkType === "internal"
          ? node.doc?.value?.slug || node.doc?.value?.id || node.doc?.value
          : node.url
        : undefined;
    return inline(
      node.children || [],
      node.type === "link" && node.linkType === "internal"
        ? url && `/story/${url}`
        : url || href,
    );
  });

const sameStyle = (a, b) =>
  a.bold === b.bold &&
  a.italic === b.italic &&
  a.code === b.code &&
  a.href === b.href;

/** Without empty runs, double spaces, and spaces at the start and at the end. */
export const tidy = (runs) => {
  const out = [];
  for (let run of runs) {
    let { text } = run;
    // Editors sometimes link the full stop after a link, too.
    if (run.href && /^[\s\p{P}]+$/u.test(text))
      run = { ...run, href: undefined };
    const last = out.at(-1);
    if (!last || /\s$/.test(last.text)) text = text.replace(/^\s+/, "");
    if (!run.code) text = text.replace(/ +(?=[,;:)])/g, "");
    if (last && /^[,;:)]/.test(text)) last.text = last.text.trimEnd();
    if (!text) continue;
    // A link without a text of its own, only spaces.
    if (run.href && !text.trim()) {
      if (last) last.text += " ";
      continue;
    }
    // Bold spaces don't exist.
    if (last && (sameStyle(last, run) || (!text.trim() && !last.href))) {
      last.text += text;
    } else {
      out.push({ ...run, text });
    }
  }
  while (out.length) {
    const last = out.at(-1);
    last.text = last.text.trimEnd();
    if (last.text) break;
    out.pop();
  }
  return out;
};

/** One list of runs for every line of the text. */
const lines = (runs) => {
  const out = [[]];
  for (const run of runs) {
    run.text.split(/\r?\n/).forEach((text, i) => {
      if (i) out.push([]);
      out.at(-1).push({ ...run, text });
    });
  }
  return out.map(tidy);
};

export const textOf = (runs) => runs.map((run) => run.text).join("");

const HEADING = /^h([1-6])$/;

const LIST = /^[uo]l$/;
const NO_STYLE = { bold: false, italic: false, code: false };

const listItem = (node, type) => {
  const children = node.children || [];
  const nested = children.filter(
    (child) => LIST.test(child.type) && !(child.children || []).every(isInline),
  );
  const own = children.filter((child) => !nested.includes(child));
  const parts = own.every(isInline)
    ? [inline(own)]
    : own.map((child) =>
        inline(isInline(child) ? [child] : child.children || []),
      );
  // The paragraphs of an item are one text.
  const runs = tidy(
    parts
      .flatMap((part) => [...part, { text: " ", ...NO_STYLE }])
      .map((run) => ({ ...run, text: run.text.replace(/\s*\n\s*/g, " ") })),
  );
  const blocks = toBlocks(nested);
  // Only a list in the item: its items are at the same level.
  if (!runs.length && blocks.length === 1 && blocks[0].items) return blocks;
  return runs.length || blocks.length
    ? [{ type, items: [{ runs, blocks }] }]
    : [];
};

/** The rich text as blocks. */
export const toBlocks = (nodes) => {
  const out = [];
  const add = (block) => {
    const last = out.at(-1);
    // Editors often start a new list for every item.
    if (last && last.type === block.type && block.items) {
      last.items.push(...block.items);
    } else {
      out.push(block);
    }
  };
  for (const node of nodes || []) {
    const heading = HEADING.exec(node.type || "");
    if (node.type === "li") {
      // An item left out of its list.
      listItem(node, "ul").forEach(add);
    } else if (LIST.test(node.type)) {
      for (const child of node.children || []) {
        const blocks =
          child.type && child.type !== "li"
            ? withoutGaps(toBlocks([child]))
            : listItem(child, node.type);
        blocks.forEach(add);
      }
    } else if (heading) {
      const runs = tidy(
        lines(inline(node.children || []))
          .flatMap((line) => [...line, { text: " " }])
          .map((run) => ({ ...run, bold: false })),
      );
      if (runs.length) add({ type: "h", level: Number(heading[1]), runs });
    } else {
      const type = node.type === "blockquote" ? "quote" : "p";
      const written = lines(
        inline(isInline(node) ? [node] : node.children || []),
      );
      if (written.every((runs) => !runs.length)) add({ type: "gap" });
      written
        .filter((runs) => runs.length)
        .forEach((runs) => add({ type, runs }));
    }
  }
  return out;
};

export const withoutGaps = (blocks) =>
  blocks.filter((block) => block.type !== "gap");

/** Removes the first `length` characters. */
const skip = (runs, length) => {
  const out = [];
  for (const run of runs) {
    if (length >= run.text.length) {
      length -= run.text.length;
      continue;
    }
    out.push({ ...run, text: run.text.slice(length) });
    length = 0;
  }
  return tidy(out);
};

/** "Label: a text" as its two parts, or null. */
export const splitLabel = (runs) => {
  const match = /^([^:.]{2,90}?)\s*:\s*(?=\S)/.exec(textOf(runs));
  return match && { label: match[1], rest: skip(runs, match[0].length) };
};

/** The first sentence and the others, for a text that is one long paragraph. */
export const splitSentence = (runs) => {
  const match = /^.+?[.!?]\s+(?=\p{Lu})/u.exec(textOf(runs));
  if (!match) return null;
  const rest = skip(runs, match[0].length);
  let left = match[0].trimEnd().length;
  const first = [];
  for (const run of runs) {
    if (left <= 0) break;
    first.push({ ...run, text: run.text.slice(0, left) });
    left -= run.text.length;
  }
  return { first: tidy(first), rest };
};

/** An address in a text is shown as its site. */
const siteName = ({ text, href }) =>
  href.startsWith("http") ? new URL(href).hostname.replace(/^www\./, "") : text;

/** HTML of the blocks; `links` knows the pages of the site. */
export const createPrinter = (links) => {
  const run = (item) => {
    let text = html`${item.text}`;
    const target = item.href && links(item.href);
    if (target) {
      if (item.bare) text = html`${target.title || siteName(item)}`;
      text = target.external
        ? html`<a href="${target.href}" rel="noopener" target="_blank">${text}</a>`
        : html`<a href="${target.href}">${text}</a>`;
    }
    if (item.code) text = html`<code>${text}</code>`;
    if (item.italic) text = html`<em>${text}</em>`;
    return text;
  };

  // Neighbours in bold are one <strong>, links included.
  const inlineHtml = (runs) => {
    const out = [];
    for (let i = 0; i < runs.length;) {
      if (!runs[i].bold) {
        out.push(run(runs[i++]));
        continue;
      }
      const bold = [];
      while (runs[i]?.bold) bold.push(run(runs[i++]));
      out.push(html`<strong>${bold}</strong>`);
    }
    return out;
  };

  const list = (block) => {
    const items = block.items.map(
      (item) => html`<li>${inlineHtml(item.runs)}${blocks(item.blocks)}</li>`,
    );
    return block.type === "ol"
      ? html`<ol class="li">${items}</ol>`
      : html`<ul class="li">${items}</ul>`;
  };

  const blocks = (all, { heading = 3 } = {}) =>
    all.map((block) => {
      if (block.type === "gap") return "";
      if (block.items) return list(block);
      if (block.type === "h") {
        const tag = raw(`h${heading}`);
        return html`<${tag}>${inlineHtml(block.runs)}</${tag}>`;
      }
      return html`<p>${inlineHtml(block.runs)}</p>`;
    });

  return { inline: inlineHtml, blocks, link: links };
};

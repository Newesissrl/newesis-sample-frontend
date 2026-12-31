// One function for every kind of page. The kind of a story comes from its tags
// and its blocks, its layout from the structure of its text: a new story gets
// the right page without changes here.
import { html } from "./html.js";
import * as icons from "./icons.js";
import { countriesOf } from "./countries.js";
import { config } from "./config.js";
import { fromMzinga, imageOf, previewOf } from "./images.js";
import { FORM_PATH, createLinks, pathOf } from "./links.js";
import {
  createPrinter,
  splitLabel,
  splitSentence,
  textOf,
  tidy,
  toBlocks,
  withoutGaps,
} from "./richtext.js";
import {
  BLUE,
  LIST_SPACE,
  SKY,
  SPACE,
  WHITE,
  button,
  duo,
  go,
  image,
  next,
  opening,
  personName,
  point,
  published,
  rows,
  subtitle,
  twoLines,
} from "./parts.js";

const RECRUIT = "recruit@newesis.com";
const HOME_PROJECTS = 10;

/** The site of a language, ready to print its contents. */
const withPrinter = (site) => ({
  ...site,
  print: createPrinter(createLinks(site.contents, site.locale, site.siteUrl)),
});

const blockKinds = (story) =>
  new Set((story.body || []).map((block) => block.blockType));

/** The columns of a story, as blocks, without the empty ones. */
const columnsOf = (story) =>
  (story.body || [])
    .filter((block) => block.blockType === "content")
    .flatMap((block) => block.columns || [])
    .map((column) => toBlocks(column.richText))
    .filter((blocks) => withoutGaps(blocks).length);

const same = (runs, text) => textOf(runs) === text;

/** A text that repeats the summary, already under the title. */
const withoutSummary = (blocks, story) =>
  blocks[0]?.runs && same(blocks[0].runs, story.summary)
    ? blocks.slice(1)
    : blocks;

const linkOf = (runs) => runs.find((run) => run.href);

/** The first text in large letters, and the others. */
const introduction = (blocks, print) => {
  let [first, ...others] = blocks;
  if (first?.type !== "p")
    return html`<div class="txt">${print.blocks(blocks)}</div>`;
  if (!others.length && textOf(first.runs).length > 500) {
    const parts = splitSentence(first.runs);
    if (parts) {
      first = { ...first, runs: parts.first };
      others = [{ type: "p", runs: parts.rest }];
    }
  }
  return duo(
    print.inline(first.runs),
    others.length > 0 && print.blocks(others),
  );
};

/** The first sentences, for a description. */
const excerpt = (text) => {
  if (text.length <= 300) return text;
  const end = text.lastIndexOf(". ", 300);
  return end > 0 ? text.slice(0, end + 1) : `${text.slice(0, 297)}...`;
};

const describe = (story, more = {}) => ({
  title: story.title,
  description: story.summary || story.title,
  path: pathOf(story),
  preview: previewOf(story),
  ...more,
});

const main = (...parts) => html`<main id="main" data-flow>
${parts}
</main>`;

// Home and lists

const serviceCard = (story, { locale, to }) => {
  const picture = imageOf(story, locale);
  return html`<a class="svc" href="${to(pathOf(story))}">${
    picture &&
    html`<div class="svc-ph${picture.logo && " logo"}">${image(picture, {
      sizes: "(max-width:820px) 92vw, 580px",
      alt: "",
    })}</div>`
  }<div class="svc-tx"><h3>${story.title}</h3>${go}<p>${story.summary}</p></div></a>`;
};

const personCard = (story, { locale, to }, look = "") => {
  const picture = imageOf(story, locale, { portrait: true });
  return html`<a class="per${look}" href="${to(pathOf(story))}"><div class="per-ph">${
    picture &&
    image(picture, {
      sizes: "(max-width:560px) 46vw, (max-width:1080px) 45vw, 300px",
    })
  }</div><div class="per-tx"><h3>${personName(story)}</h3>${go}<p>${story.summary}</p></div></a>`;
};

const logo = (story, locale, alt = "") => {
  const picture = imageOf(story, locale);
  return picture && { picture, tag: image(picture, { sizes: "262px", alt }) };
};

const projectCard = (story, { locale, to }) => {
  const mark = logo(story, locale);
  const sub = subtitle(story);
  return html`<a class="prj" href="${to(pathOf(story))}"><div class="prj-lg" style="background:${mark?.picture.background || "#fff"}">${mark?.tag}</div><div class="prj-tx"><div><h3>${story.title}</h3>${
    sub && html`<p>${sub}</p>`
  }</div>${go}</div></a>`;
};

export const home = (site) => {
  const { t, to, contents } = site;
  const { services, persons, positions, projects } = contents;
  const dots = Math.max(0, services.length - 1);
  return {
    path: "/",
    fullTitle: t.homeTitle,
    description: t.homeDescription,
    main: main(
      html`<section class="hero paper rel" data-line="${BLUE}"><div class="wrap hero-grid"><div>
<p class="kind">${t.kind}</p>
<h1><span>Be Professional</span> <span class="hl">Have Fun!</span></h1>
<p class="sub">${t.intro}</p>
<div class="btns">${button("#services", t.services, { look: "down", icon: icons.down })}${button(to("/story/work-with-us"), t.workWithUs, { look: "line" })}</div>
</div><div class="nmark">${icons.mark}${point("left:15.8%;top:88%")}</div></div></section>
<section class="sec paper flush rel" data-line="${BLUE}" style="padding-bottom:clamp(110px,12vw,180px)"><div class="wrap"><div class="frame"><video controls muted loop playsinline preload="none" data-auto poster="/assets/img/video-poster.webp" aria-label="${t.videoLabel}"><source src="/assets/video/newesis-corporate-video.mp4" type="video/mp4"></video></div></div>
${point("left:0;bottom:62px", "x")}${point("right:var(--edge);bottom:62px", "y")}</section>
<section class="sec blue rel" id="services" data-line="${WHITE}"><div class="wrap"><h2 class="h2 run">${t.services}</h2>
<div class="svc-grid">${point("left:0;top:calc(clamp(76px,10.4vw,156px)*-.5)", "x")}${point("left:50%;top:0", "y")}${services.map(
        (story) => serviceCard(story, site),
      )}${Array.from(
        { length: dots },
        (_, i) =>
          html`<i class="wp desk" style="left:50%;top:${Math.round(((i + 1) * 96) / services.length)}%" data-k="x" data-dot></i>`,
      )}${point("left:0;bottom:44px", "x")}</div></div>
${point("left:var(--edge);bottom:0", "y")}</section>
<section class="sec ink rel" id="people" data-line="${SKY}"><div class="wrap"><h2 class="h2 run">${t.people}</h2>
<div class="per-grid">${point("left:0;top:20%", "x")}${persons.map((story) => personCard(story, site))}${
        positions && personCard(positions, site, " jobs")
      }</div></div>
${point("right:var(--edge);top:0", "y")}${point("right:0;bottom:62px", "x", "desk")}${point("left:var(--lane);bottom:0", "y", "desk")}</section>
<section class="sec paper rel end" id="projects" data-line="${BLUE}"><div class="wrap"><h2 class="h2 run">${t.projects}</h2>
<div class="prj-grid">${point("left:0;top:-36px", "x", "mob")}${point("left:50%;top:-36px", "y", "mob")}${projects
        .slice(0, HOME_PROJECTS)
        .map((story) =>
          projectCard(story, site),
        )}<a class="all" href="${to("/projects")}">${point("left:50%;top:30px", "x")}<h3>${t.clients}</h3><b aria-hidden="true">${projects.length}</b>${go}</a></div></div></section>`,
    ),
  };
};

export const clients = (site) => {
  const { t, contents } = site;
  const names = contents.projects
    .filter((story) => !blockKinds(story).has("oembed"))
    .slice(0, 8)
    .map((story) => story.title);
  return {
    path: "/projects",
    title: t.clients,
    description: t.clientsDescription(
      contents.projects.length,
      names.join(", "),
    ),
    main: main(
      html`<section class="ph plain paper rel" data-line="${BLUE}" style="padding-bottom:clamp(40px,5vw,70px)"><div class="wrap ph-grid"><h1>${t.clients}</h1></div>${point("right:var(--edge);top:0")}</section>
<section class="sec paper flush rel end" data-line="${BLUE}"><div class="wrap"><div class="prj-grid">${contents.projects.map(
        (story) => projectCard(story, site),
      )}</div></div></section>`,
    ),
  };
};

// Stories

const person = (story, site) => {
  const { t, to, print, locale, contents } = site;
  const blocks = withoutSummary(columnsOf(story).flatMap(withoutGaps), story);
  const quotes = blocks.filter((block) => block.type === "quote");
  const others = blocks.filter((block) => block.type !== "quote");
  return describe(story, {
    main: main(
      opening({
        look: "blue",
        line: WHITE,
        person: true,
        back: { href: `${to("/")}#people`, label: t.people },
        title: personName(story),
        sub: story.summary,
        picture: imageOf(story, locale),
      }),
      html`<section class="sec paper rel" data-line="${BLUE}"><div class="wrap">${
        others.length > 0 && introduction(others, print)
      }${quotes.map(
        (quote) =>
          html`<blockquote class="panel c-ink" style="margin-top:clamp(56px,7vw,104px)"><p class="big">${print.inline(quote.runs.map((run) => ({ ...run, italic: false })))}</p></blockquote>`,
      )}${attachments(story, site)}${published(story, site)}</div></section>`,
      next(story, contents.persons, t.nextPerson, site),
    ),
  });
};

/** An image and a player that starts only after a click. */
const youtubeId = (address) => {
  try {
    const url = new URL(address);
    const id = url.hostname.endsWith("youtu.be")
      ? url.pathname.slice(1)
      : /(^|\.)youtube\.com$/.test(url.hostname)
        ? url.searchParams.get("v")
        : null;
    return id && /^[\w-]{5,20}$/.test(id) ? id : null;
  } catch {
    return null;
  }
};

const player = (id, title, t) =>
  html`<button type="button" data-yt="${id}" data-title="${title}" aria-label="${t.watch}: ${title}"><span>${icons.play}${t.watch}</span></button>`;

/** Images and videos that the editors put in a story, after its text. */
const attachments = (story, { t }) =>
  (story.body || []).map((block) => {
    let content;
    if (block.blockType === "oembed") {
      const id = youtubeId(block.oEmbedURL);
      content =
        id && html`<div class="ep-v">${player(id, story.title, t)}</div>`;
    } else if (block.media?.url) {
      content = image(fromMzinga(block.media), {
        sizes: "(max-width: 1240px) 92vw, 1200px",
      });
    } else if (block.video?.url) {
      content = html`<video controls playsinline preload="metadata" src="${block.video.url}"></video>`;
    }
    return content && html`<div class="frame attached">${content}</div>`;
  });

const onlyAddress = (block) =>
  block.type === "p" && /^https?:\/\/\S+$/.test(textOf(block.runs));

const episodes = (story, { t, print }) => {
  const out = [];
  let words = null;
  for (const block of story.body || []) {
    if (block.blockType === "content") {
      words = (block.columns || []).flatMap((column) =>
        withoutGaps(toBlocks(column.richText)).filter(
          (item) => !onlyAddress(item),
        ),
      );
    } else if (block.blockType === "oembed" && words) {
      const id = youtubeId(block.oEmbedURL);
      const titles = words.filter((item) => item.type === "h");
      const label = titles.length > 1 ? textOf(titles[0].runs) : "";
      const title = textOf(titles.at(-1)?.runs || []) || story.title;
      out.push({
        id,
        label,
        title,
        texts: words.filter((item) => item.type !== "h"),
      });
      words = null;
    }
  }
  return html`<div class="eps" style="margin-top:clamp(56px,7vw,104px)">${out.map(
    (item, i) =>
      html`<article class="ep"><div class="ep-t">${
        item.label && html`<p class="n">${item.label}</p>`
      }<h2>${item.title}</h2><div class="txt">${print.blocks(item.texts)}</div></div><div class="ep-v"><b aria-hidden="true">${i + 1}</b>${
        item.id && player(item.id, item.title, t)
      }</div></article>`,
  )}</div>`;
};

const project = (story, site) => {
  const { t, to, print, locale, contents } = site;
  const podcast = blockKinds(story).has("oembed");
  const blocks = podcast
    ? withoutGaps(columnsOf(story)[0] || [])
    : columnsOf(story).flatMap(withoutGaps);
  const last = blocks.at(-1);
  let words;
  if (podcast) {
    words = html`${introduction(blocks, print)}${episodes(story, site)}`;
  } else if (blocks.length < 2 || last.type !== "p") {
    words =
      blocks.length === 1 && last.type === "p"
        ? html`<div class="panel c-blue on-blue"><p class="big">${print.inline(last.runs)}</p></div>`
        : blocks.length > 0 && introduction(blocks, print);
  } else {
    // The client first, then what Newesis does for it.
    const [first, ...middle] = blocks.slice(0, -1);
    words = html`<div class="duo"><div>${
      first.runs && textOf(first.runs).length <= 360
        ? html`<p class="big">${print.inline(first.runs)}</p>`
        : html`<div class="txt">${print.blocks([first])}</div>`
    }${
      middle.length > 0 &&
      html`<div style="margin-top:26px"><div class="txt">${print.blocks(middle)}</div></div>`
    }</div><div class="panel c-blue on-blue"><div class="txt sub">${print.blocks([last])}</div></div></div>`;
  }
  return describe(story, {
    // The summary of many clients is only their name.
    ...(!subtitle(story) &&
      last?.runs && { description: excerpt(textOf(last.runs)) }),
    main: main(
      opening({
        look: "ink",
        line: SKY,
        back: { href: to("/projects"), label: t.clients },
        title: story.title,
        sub: subtitle(story),
        picture: imageOf(story, locale),
      }),
      html`<section class="sec paper rel" data-line="${BLUE}"><div class="wrap">${words}${!podcast && attachments(story, site)}${published(story, site)}</div></section>`,
      next(story, contents.projects, t.nextProject, site),
    ),
  });
};

/** A column that starts with a title. */
const titled = (blocks) => {
  const [first, ...body] = withoutGaps(blocks);
  return first?.type === "h" ? { title: textOf(first.runs), body } : null;
};

const internalLink = (blocks, print) => {
  for (const block of blocks) {
    const run = block.runs && linkOf(block.runs);
    const target = run && print.link(run.href);
    if (target && !target.external && target.title) return { run, target };
  }
  return null;
};

/** Services, and every story without a kind of its own. */
const article = (story, site, { back, after }) => {
  const { print, locale } = site;
  const columns = columnsOf(story);
  const parts = columns.map((blocks) => titled(blocks) || withoutGaps(blocks));
  if (Array.isArray(parts[0])) parts[0] = withoutSummary(parts[0], story);
  const plain = parts.filter((part) => Array.isArray(part) && part.length);
  const withTitle = parts.filter((part) => !Array.isArray(part));
  const inRows = withTitle.length > 2;

  const panels = withTitle.map(({ title, body }) => {
    const link = internalLink(body, print);
    return html`<div class="panel c-ink" style="${SPACE}"><div class="duo"><h2>${title}</h2><div><div class="txt">${print.blocks(body)}</div>${
      link && button(link.target.href, link.target.title, { look: "light" })
    }</div></div></div>`;
  });

  return describe(story, {
    main: main(
      opening({
        back,
        title: story.title,
        sub: subtitle(story),
        picture: imageOf(story, locale),
      }),
      html`<section class="sec paper flush rel" data-line="${BLUE}"><div class="wrap">${plain.map(
        (blocks, i) =>
          html`<div style="${i > 0 && SPACE}">${introduction(splitList(blocks), print)}</div>`,
      )}${!inRows && panels}${attachments(story, site)}${!inRows && published(story, site)}</div></section>`,
      inRows &&
        html`<section class="sec ink rel" data-line="${SKY}"><div class="wrap"><div class="rows">${rows(
          withTitle.map(({ title, body }) => ({
            title,
            body: print.blocks(body),
          })),
        )}</div></div></section><section class="paper rel" data-line="${BLUE}"><div class="wrap">${published(story, site)}</div></section>`,
      after,
    ),
  });
};

/** "The objectives are:" and three or more paragraphs: a list and a conclusion. */
const splitList = (blocks) => {
  const at = blocks.findIndex(
    (block) => block.type === "p" && textOf(block.runs).endsWith(":"),
  );
  const items = blocks.slice(at + 1, -1);
  if (at < 0 || items.length < 3 || items.some((block) => block.type !== "p")) {
    return blocks;
  }
  return [
    ...blocks.slice(0, at + 1),
    { type: "ul", items: items.map(({ runs }) => ({ runs, blocks: [] })) },
    blocks.at(-1),
  ];
};

const service = (story, site) =>
  article(story, site, {
    back: { href: `${site.to("/")}#services`, label: site.t.services },
    after: next(story, site.contents.services, site.t.nextService, site),
  });

const job = (story, site) => {
  const { t, to, print, locale } = site;
  const facts = [];
  const sections = [];
  let invitation = null;
  for (const column of columnsOf(story)) {
    const [first, ...others] = column.filter(
      (block, i) => i > 0 || block.type !== "gap",
    );
    const label = first.runs && splitLabel(first.runs);
    const rest = withoutGaps(others);
    if (!rest.length && label) {
      facts.push({ label: label.label, value: textOf(label.rest) });
    } else if (first.runs && /:\s*$/.test(textOf(first.runs))) {
      // Paragraphs after an empty line, or many of them, are a list.
      const list =
        (others[0]?.type === "gap" || rest.length > 2) &&
        rest.every((block) => block.type === "p" && !linkOf(block.runs));
      sections.push({
        title: textOf(first.runs).replace(/\s*:\s*$/, ""),
        body: list
          ? [
              {
                type: "ul",
                items: rest.map(({ runs }) => ({ runs, blocks: [] })),
              },
            ]
          : rest,
      });
    } else {
      invitation = withoutGaps(column);
    }
  }
  const form = to(FORM_PATH);
  return describe(story, {
    main: main(
      opening({
        look: "ink",
        line: SKY,
        back: {
          href: `${to("/story/work-with-us")}#positions`,
          label: t.openPositions,
        },
        title: story.title,
        sub: subtitle(story),
        after:
          facts.length > 0 &&
          html`<dl class="facts">${facts.map(
            ({ label, value }) =>
              html`<div><dt>${label}</dt><dd>${value}</dd></div>`,
          )}</dl>`,
        picture: imageOf(story, locale),
      }),
      html`<section class="sec paper rel" data-line="${BLUE}"><div class="wrap">${sections.map(
        ({ title, body }) =>
          html`<div class="drow"><h2>${title}</h2><div class="txt">${print.blocks(body)}</div></div>`,
      )}${published(story, site)}</div></section>`,
      html`<section class="sec paper flush rel end" data-line="${BLUE}">${point("right:var(--edge);top:-62px", "x")}${point("left:50%;top:-62px", "y")}<div class="wrap"><div class="panel c-blue on-blue">${point("left:50%;top:24px", "x")}<div class="duo"><p class="big">${
        invitation ? print.inline(invitation[0].runs) : t.workWithUs
      }</p><div><div class="txt">${
        invitation && print.blocks(invitation.slice(1))
      }</div><div class="btns">${button(form, t.applyWithForm, { look: "light" })}</div></div></div></div></div></section>`,
    ),
  });
};

const handbook = (story, site) => {
  const { t, to, print, locale } = site;
  const chapters = columnsOf(story)
    .map((blocks) => titled(blocks) || { title: "", body: withoutGaps(blocks) })
    .map(({ title, body }) => ({
      title,
      // A line in bold before a list is a title.
      body: body.map((block, i) =>
        block.type === "p" &&
        body[i + 1]?.items &&
        block.runs.every((run) => run.bold)
          ? {
              type: "h",
              level: 3,
              runs: block.runs.map((run) => ({ ...run, bold: false })),
            }
          : block,
      ),
    }));
  return describe(story, {
    main: main(
      opening({
        back: { href: to("/about-us"), label: t.aboutUs },
        title: story.title,
        sub: subtitle(story),
        picture: imageOf(story, locale),
      }),
      html`<section class="sec paper flush rel" data-line="${BLUE}"><div class="wrap book"><nav class="toc" aria-label="${t.contents}">${chapters.map(
        ({ title }, i) => title && html`<a href="#c${i + 1}">${title}</a>`,
      )}</nav><div>${chapters.map(
        ({ title, body }, i) =>
          html`<section class="chap" id="c${i + 1}">${title && html`<h2>${title}</h2>`}<div class="txt">${print.blocks(body)}</div></section>`,
      )}${published(story, site)}</div></div></section>`,
      html`<section class="sec paper flush rel end" data-line="${BLUE}">${point("right:var(--edge);top:-10px", "x")}${point("left:50%;top:-10px", "y")}<div class="wrap" style="padding-top:60px"><a class="next" href="${to("/story/work-with-us")}">${point("left:50%;top:24px", "x")}<strong>${t.workWithUs}</strong>${go}</a></div></section>`,
    ),
  });
};

const legal = (story, { t, print }) => {
  const parts = columnsOf(story).map(
    (blocks) => titled(blocks) || { title: "", body: withoutGaps(blocks) },
  );
  // "Last Modified ..." closes the page.
  const last = parts.at(-1)?.body;
  const modified =
    last?.length > 1 && last.at(-1).type === "p" ? last.pop() : null;
  return describe(story, {
    title: t.privacyPolicy,
    main: html`<main id="main">
${opening({ title: story.title })}<section class="sec paper flush rel"><div class="wrap">${parts.map(
      ({ title, body }) =>
        html`<div class="drow"><h2>${title}</h2><div class="txt">${print.blocks(body)}</div></div>`,
    )}${modified && html`<p class="pub">${print.inline(modified.runs)}</p>`}</div></section>
</main>`,
  });
};

// About us

const strip = (site) => {
  const { t, to, locale, contents } = site;
  const logos = (hidden) =>
    contents.projects.map((story) => {
      const mark = logo(story, locale, hidden ? "" : story.title);
      return (
        mark &&
        html`<li><a href="${to(pathOf(story))}" style="background:${mark.picture.background || "#fff"}"${hidden && html` tabindex="-1"`}>${mark.tag}</a></li>`
      );
    });
  return html`<div class="marq" id="loghi" role="region" aria-label="${t.clientLogos}"><div class="marq-run"><ul>${logos(false)}</ul><ul aria-hidden="true">${logos(true)}</ul></div></div>`;
};

/** A title, an optional text and smaller titles, each with its own text. */
const nested = ({ title, body }) => {
  const at = body.findIndex((block) => block.type === "h");
  const lead = at < 0 ? body : body.slice(0, at);
  const items = [];
  for (const block of at < 0 ? [] : body.slice(at)) {
    if (block.type === "h") items.push({ title: textOf(block.runs), body: [] });
    else items.at(-1).body.push(block);
  }
  return { title, lead, items };
};

const about = (story, site) => {
  const { t, to, print, locale } = site;
  const sections = [];
  const flush = (body) =>
    html`<section class="sec paper flush rel" data-line="${BLUE}">${body}</section>`;
  const [first = [], ...others] = columnsOf(story).map(withoutGaps);

  // The company, then a link to the list of its clients.
  const linked = first.filter((block) => block.runs && linkOf(block.runs));
  const intro = first.filter((block) => !linked.includes(block));
  let top = html`${introduction(intro, print)}`;

  let statements = [];
  const addStatements = () => {
    if (!statements.length) return;
    sections.push(
      flush(
        html`<div class="wrap"><div class="states">${statements.map(
          ({ title, lead }, i) =>
            html`<div class="panel ${i % 2 ? "c-ink" : "c-blue"}"><h2>${title}</h2>${lead.map(
              (block) =>
                html`<p class="big">${print.inline(block.runs || [])}</p>`,
            )}</div>`,
        )}</div></div>`,
      ),
    );
    statements = [];
  };

  if (linked.length) {
    sections.push(
      flush(html`<div class="wrap duo" style="align-items:end;margin-bottom:26px"><div class="big">${print.blocks(linked)}</div><div class="marq-ctl" style="margin:0"><button type="button" aria-controls="loghi" aria-pressed="false" data-pause="${t.pause}" data-play="${t.resume}">${icons.pause}<span>${t.pause}</span></button></div></div>
${strip(site)}`),
    );
  }

  for (const blocks of others) {
    const column = titled(blocks);
    if (!column) {
      // A text with a link, and the same link as a button.
      const words = withoutSummary(blocks, story).filter((block) => block.runs);
      const only = words.find(
        ({ runs }) => runs.length === 1 && runs[0].href && words.length > 1,
      );
      const target = only && print.link(only.runs[0].href);
      const texts = words
        .filter((block) => block !== only)
        .map((block) => html`<p class="big">${print.inline(block.runs)}</p>`);
      top = html`${top}<div class="panel c-ink" style="${SPACE}"><div class="duo">${
        texts.length === 1 ? texts : html`<div>${texts}</div>`
      }${
        target &&
        html`<div style="justify-self:end;align-self:end"><a class="btn light" href="${target.href}" style="margin:0">${textOf(only.runs)}${icons.arrow}</a></div>`
      }</div></div>`;
      continue;
    }
    const { title, lead, items } = nested(column);
    const link = !items.length && internalLink(lead, print);
    if (!items.length && !link) {
      statements.push({ title, lead });
      continue;
    }
    addStatements();
    if (link) {
      // One invitation: its text without the link, that becomes the button.
      const words = lead
        .filter((block) => block.runs && !onlyAddress(block))
        .map(({ runs }) =>
          tidy(
            runs.map((run) => ({
              ...run,
              href: undefined,
              text: run.bare ? "" : run.text,
            })),
          ),
        )
        .filter((runs) => runs.length);
      sections.push(
        html`<section class="sec paper rel end" data-line="${BLUE}">${point("right:var(--edge);top:52px", "x")}${point("left:50%;top:52px", "y")}<div class="wrap"><div class="panel c-blue on-blue">${point("left:50%;top:24px", "x")}<div class="duo"><h2>${title}</h2><div>${words.map(
          (runs) => html`<p class="sub">${print.inline(runs)}</p>`,
        )}${button(link.target.href, t.workWithUs, { look: "light" })}</div></div></div></div></section>`,
      );
    } else if (!lead.length && items.length <= 3) {
      sections.push(
        html`<section class="sec blue rel" data-line="${WHITE}"><div class="wrap"><h2 class="h2" style="margin-bottom:clamp(40px,5vw,72px)">${title}</h2><div class="cards">${items.map(
          (item) =>
            html`<div class="card"><h3>${item.title}</h3><div class="txt">${print.blocks(item.body)}</div></div>`,
        )}</div></div></section>`,
      );
    } else {
      sections.push(
        html`<section class="sec ink rel" data-line="${SKY}"><div class="wrap"><h2 class="h2">${title}</h2>${lead.map(
          (block) => html`<p class="sub">${print.inline(block.runs || [])}</p>`,
        )}<div class="rows" style="margin-top:clamp(44px,5vw,76px)">${rows(
          items.map((item) => ({
            ...item,
            level: 3,
            body: print.blocks(item.body),
          })),
        )}</div></div></section>`,
      );
    }
  }
  addStatements();

  return describe(story, {
    main: main(
      opening({
        title: story.title,
        sub: subtitle(story),
        picture: imageOf(story, locale),
      }),
      flush(html`<div class="wrap">${top}</div>`),
      sections,
    ),
  });
};

// Open positions, with the form

const AUTOCOMPLETE = {
  name: "given-name",
  surname: "family-name",
  email: "email",
  country: "country",
  city: "address-level2",
  linkedin: "url",
  github: "url",
};

const options = (list) =>
  list.map(
    ({ value, label }) => html`<option value="${value}">${label}</option>`,
  );

const field = (item, { t, to, locale }) => {
  const name = item.name;
  const words = item.label || name;
  const label = item.required
    ? words
    : html`${words} <span style="font-weight:400;opacity:.7">(${t.optional})</span>`;
  const needed = item.required && html` required`;
  const complete =
    AUTOCOMPLETE[name?.toLowerCase()] &&
    html` autocomplete="${AUTOCOMPLETE[name.toLowerCase()]}"`;
  switch (item.blockType) {
    case "message":
      return html`<p class="f-wide">${textOf(
        toBlocks(item.message).flatMap((block) => block.runs || []),
      )}</p>`;
    case "checkbox": {
      const [, before, link, after] =
        /^(.*?)(informativa (?:sulla )?privacy|privacy policy)(.*)$/i.exec(
          words,
        ) || [];
      return html`<label class="check f-wide"><input type="checkbox" name="${name}"${needed}><span>${
        link
          ? html`${before}<a href="${to("/privacy-policy")}">${link}</a>${after}`
          : label
      }</span></label>`;
    }
    case "textarea":
      return html`<label class="f-wide">${label}<textarea name="${name}"${needed}></textarea></label>`;
    case "country":
      return html`<label>${label}<select name="${name}"${needed}${complete}><option value="">${t.selectCountry}</option>${options(
        countriesOf(locale),
      )}</select></label>`;
    case "select":
      return html`<label>${label}<select name="${name}"${needed}><option value="">${t.select}</option>${options(
        uniqueOptions(item.options || []),
      )}</select></label>`;
    default: {
      const type = ["email", "number"].includes(item.blockType)
        ? item.blockType
        : "text";
      return html`<label>${label}<input type="${type}" name="${name}"${needed}${complete}></label>`;
    }
  }
};

/** One option for each label; its own label when another has the same value. */
const uniqueOptions = (list) => {
  const labels = new Set();
  const values = new Set();
  const out = [];
  for (const { value, label = value } of list) {
    if (labels.has(label)) continue;
    out.push({ label, value: values.has(value) ? label : value });
    labels.add(label);
    values.add(value);
  }
  // "Platform Engineer" with the value of "Solution Architect".
  const known = new Set(out.map(({ label }) => label));
  return out.map(({ label, value }) => ({
    label,
    value: label !== value && known.has(value) ? label : value,
  }));
};

const form = (item, site) => {
  const { t, locale } = site;
  const mail = html`<a href="mailto:${RECRUIT}">${RECRUIT}</a>`;
  const sent = textOf(
    toBlocks(item.confirmationMessage).flatMap((block) => block.runs || []),
  );
  return html`<form class="form" data-endpoint="${config.apiUrl}/api/form-submissions?locale=${locale}" data-form="${item.id}" data-ok="${sent || t.formSent}" data-ko="${html`${t.formError[0]}${mail}${t.formError[1]}`.toString()}">${(
    item.fields || []
  ).map((entry) =>
    field(entry, site),
  )}<p class="form-msg" role="status"></p><button class="btn" type="submit">${item.submitButtonLabel || "OK"}${icons.arrow}</button></form>`;
};

const isList = (block) => Boolean(block?.items);

const position = ({ title, body }, { t, print }) => {
  const facts = [];
  const words = [];
  let link = null;
  for (const item of body.flatMap((block) =>
    isList(block) ? block.items : [block],
  )) {
    const target = linkOf(item.runs || []);
    const label = splitLabel(item.runs || []);
    if (target && item.runs.length === 1) link = print.link(target.href);
    else if (label && textOf(label.rest).length <= 100) facts.push(label);
    else words.push(label ? label.rest : item.runs || []);
  }
  const name = title.replace(/^(position|posizione)\s*:\s*/i, "");
  return html`<article class="job"><div><h3>${name}</h3><dl>${facts.map(
    ({ label, rest }) =>
      html`<div><dt>${label}:</dt><dd>${print.inline(rest)}</dd></div>`,
  )}</dl></div><div>${words.map((runs) => html`<p>${print.inline(runs)}</p>`)}${
    link &&
    html`<a class="btn" href="${link.href}" aria-label="${t.roleDetails}: ${name}">${t.roleDetails}${icons.arrow}</a>`
  }</div></article>`;
};

const careers = (story, site) => {
  const { t, print, locale, contents } = site;
  const [intro = [], ...columns] = columnsOf(story).map(withoutGaps);
  const lead = (blocks, style) =>
    blocks.map(
      (block, i) =>
        html`<p class="sub"${(i === 0 || style.includes("max")) && html` style="${style}"`}>${print.inline(block.runs || [])}</p>`,
    );

  const sections = columns.map((blocks) => {
    const column = titled(blocks);
    if (!column) {
      return html`<section class="sec paper rel" data-line="${BLUE}"><div class="wrap">${introduction(blocks, print)}</div></section>`;
    }
    const { title, lead: words, items } = nested(column);
    const texts = words.filter((block) => !isList(block));
    const entries = words.filter(isList).flatMap((block) => block.items);
    if (items.some(({ body }) => body.some(isList))) {
      return html`<section class="sec paper rel" id="positions" data-line="${BLUE}"><div class="wrap"><h2 class="h2">${title}</h2>${lead(texts, "margin-top:22px")}<div class="jobs-grid" style="${LIST_SPACE}">${items.map(
        (item) => position(item, site),
      )}</div></div></section>`;
    }
    if (items.length) {
      return html`<section class="sec paper rel" data-line="${BLUE}"><div class="wrap"><h2 class="h2">${title}</h2>${lead(texts, "margin-top:22px;max-width:36em")}<div class="states" style="${LIST_SPACE}">${items.map(
        (item, i) =>
          html`<div class="panel ${i % 2 ? "c-blue on-blue" : "c-ink"}" style="gap:28px"><h3 style="font-size:clamp(28px,3vw,42px)">${item.title}</h3><div class="txt">${print.blocks(item.body)}</div></div>`,
      )}</div></div></section>`;
    }
    const labelled = entries.map((entry) => ({
      entry,
      label: splitLabel(entry.runs),
    }));
    if (entries.length && labelled.every(({ label }) => label)) {
      // Titles in bold are cards, the others short rows.
      return entries.every(({ runs }) => runs[0].bold)
        ? html`<section class="sec blue rel" data-line="${WHITE}"><div class="wrap"><h2 class="h2">${title}</h2>${lead(texts, "margin-top:22px")}<div class="cards two" style="${LIST_SPACE}">${labelled.map(
            ({ label }) =>
              html`<div class="card"><h3>${label.label}</h3><p>${print.inline(capital(label.rest))}</p></div>`,
          )}</div></div></section>`
        : html`<section class="sec ink rel" data-line="${SKY}"><div class="wrap"><h2 class="h2">${title}</h2>${lead(texts, "margin-top:22px;max-width:36em")}<div class="rows" style="${LIST_SPACE};gap:12px">${labelled.map(
            ({ label }) =>
              html`<div class="row" style="padding-block:24px;align-items:center"><h3 style="font-size:clamp(21px,2vw,29px)">${label.label}</h3><p class="sub">${print.inline(label.rest)}</p></div>`,
          )}</div></div></section>`;
    }
    return html`<section class="sec paper rel" data-line="${BLUE}"><div class="wrap"><h2 class="h2">${title}</h2><div class="txt measure" style="${LIST_SPACE}">${print.blocks(column.body)}</div></div></section>`;
  });

  const embedded = story.body.find(
    (block) => block.blockType === "embeddedForm",
  );
  const id = embedded.form?.id || embedded.form;
  const item = contents.forms.get(id);
  const invitation = titled(toBlocks(embedded.richText)) || {
    title: t.workWithUs,
    body: withoutGaps(toBlocks(embedded.richText)),
  };

  return describe(story, {
    main: main(
      opening({
        title: twoLines(story.title, " - "),
        sub: subtitle(story),
        after:
          contents.jobs.length > 0 &&
          html`<div class="btns" style="margin-top:32px">${button("#positions", t.openPositions, { look: "down", icon: icons.down })}</div>`,
        picture: imageOf(story, locale),
      }),
      html`<section class="sec paper flush rel" data-line="${BLUE}"><div class="wrap">${introduction(intro, print)}</div></section>`,
      sections,
      html`<section class="sec ink rel" id="apply" data-line="${SKY}">${point("right:var(--edge);top:52px", "x")}${point("left:50%;top:52px", "y")}<div class="wrap"><div class="panel c-paper apply">${point("left:50%;top:24px", "x")}<div><h2>${invitation.title}</h2><div style="margin-top:26px"><div class="txt">${print.blocks(invitation.body)}</div></div></div>${
        item && form(item, site)
      }</div></div></section>`,
    ),
  });
};

/** With its first letter in capitals. */
const capital = (runs) =>
  runs.map((run, i) =>
    i
      ? run
      : { ...run, text: run.text.charAt(0).toUpperCase() + run.text.slice(1) },
  );

const KINDS = [
  [(story) => story.slug === "about-us", about],
  [(story) => story.slug === "newesis-srl-privacy-policy", legal],
  [(story) => blockKinds(story).has("embeddedForm"), careers],
  [(story, { jobs }) => jobs.includes(story), job],
  [(story, { handbooks }) => handbooks.includes(story), handbook],
  [(story, { persons }) => persons.includes(story), person],
  [(story, { projects }) => projects.includes(story), project],
  [(story, { services }) => services.includes(story), service],
];

export const storyPage = (story, site) => {
  const [, kind] = KINDS.find(([is]) => is(story, site.contents)) || [];
  return kind ? kind(story, site) : article(story, site, {});
};

// Messages

const message = (site, title, text, actions) => ({
  title,
  description: text,
  noindex: true,
  main: html`<main id="main">
<section class="ph paper rel"><div class="wrap ph-grid"><div><h1>${title}</h1><p class="sub">${text}</p>${
    actions.length > 0 &&
    html`<div class="btns" style="margin-top:32px">${actions}</div>`
  }</div><div class="nmark">${icons.markPlain}</div></div></section>
</main>`,
});

export const notFound = (site) =>
  message(site, site.t.notFound, site.t.notFoundText, [
    button(site.to("/"), site.t.toHome),
  ]);

/** The story exists, but only in the other language. */
export const notTranslated = (site, address) =>
  message(site, site.t.notTranslated, site.t.notTranslatedText, [
    button(address, site.t.otherLanguage),
    button(site.to("/"), site.t.toHome, { look: "line" }),
  ]);

export const unavailable = (site) =>
  message(site, site.t.unavailable, site.t.unavailableText, []);

export { withPrinter };

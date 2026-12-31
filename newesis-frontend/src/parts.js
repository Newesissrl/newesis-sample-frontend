// The parts that several pages use. The empty <i class="wp"> are the points
// that the coloured line follows through the page (see site.js).
import { html } from "./html.js";
import * as icons from "./icons.js";
import { longDate } from "./i18n.js";
import { pathOf } from "./links.js";

export const BLUE = "#2f6aa5";
export const SKY = "#38bdf8";
export const WHITE = "#ffffff";

const SPACE = "margin-top:clamp(64px,8vw,120px)";
const LIST_SPACE = "margin-top:clamp(40px,5vw,72px)";
export { SPACE, LIST_SPACE };

/** A point of the line: `keep` is the coordinate of the point before. */
export const point = (style, keep, more = "") =>
  html`<i class="wp${more && ` ${more}`}" style="${style}"${keep && html` data-k="${keep}"`}></i>`;

export const button = (href, label, { look = "", icon = icons.arrow } = {}) =>
  html`<a class="btn${look && ` ${look}`}" href="${href}">${label}${icon}</a>`;

export const go = html`<span class="go">${icons.go}</span>`;

export const image = (picture, { sizes, alt = picture.alt, eager = false }) =>
  html`<img src="${picture.src}"${
    picture.srcset && html` srcset="${picture.srcset}" sizes="${sizes}"`
  }${picture.width && html` width="${picture.width}" height="${picture.height}"`} alt="${alt}"${
    eager ? html` fetchpriority="high"` : html` loading="lazy"`
  } decoding="async">`;

/** Two lines: "Open Positions - Work with Us", a name and a surname. */
export const twoLines = (text, separator) => {
  const at = text.indexOf(separator);
  return at < 0
    ? html`${text}`
    : html`${text.slice(0, at)}<br>${text.slice(at + separator.length)}`;
};

export const personName = (story) =>
  twoLines(story.title, story.title.includes(" - ") ? " - " : " ");

const letters = (text) => text.toLowerCase().replace(/[^\p{L}\p{N}]/gu, "");

/** The summary, unless it only repeats the title or its initials. */
export const subtitle = (story) => {
  const { summary } = story;
  const initials = story.title
    .split(/\s+/)
    .map((word) => word[0])
    .join("");
  return [story.title, initials].some(
    (text) => letters(text) === letters(summary),
  )
    ? ""
    : summary;
};

/** The top of a page: title and image, with the line that starts from it. */
export const opening = ({
  look = "paper",
  line = BLUE,
  back,
  title,
  sub,
  after,
  picture,
  person = false,
}) => {
  // Smaller letters for a long title, or a word that doesn't fit a phone.
  const long =
    typeof title === "string" &&
    (title.length > 36 || title.split(/\s+/).some((word) => word.length > 15));
  const words = html`<div>${
    back &&
    html`<a class="back" href="${back.href}">${icons.arrow}${back.label}</a>`
  }<h1${long && html` class="long"`}>${title}</h1>${
    sub && html`<p class="sub">${sub}</p>`
  }${after}</div>`;
  const shape = person
    ? " tall"
    : picture?.logo
      ? ` tile${picture.background === "#000" ? " dark" : ""}`
      : "";
  const visual =
    picture &&
    html`<div class="ph-img${shape}"${
      picture.logo &&
      picture.background &&
      html` style="background:${picture.background}"`
    }>${image(picture, {
      sizes: `(max-width:820px) 92vw, ${person ? 500 : 600}px`,
      eager: true,
    })}${point("left:50%;bottom:30px")}</div>`;
  return html`<section class="ph ${look} rel${person && " person"}${!picture && " plain"}" data-line="${line}"><div class="wrap ph-grid">${
    person ? [visual, words] : [words, visual]
  }</div>${
    picture && [
      point("left:50%;bottom:44px", "x"),
      point("right:var(--edge);bottom:44px", "y"),
    ]
  }</section>`;
};

/** A large text on the left, the others on the right. */
export const duo = (big, rest) =>
  rest
    ? html`<div class="duo"><p class="big">${big}</p><div class="txt">${rest}</div></div>`
    : html`<div class="measure"><p class="big">${big}</p></div>`;

export const published = (story, { t, locale }) =>
  story.publishDate &&
  html`<p class="pub">${t.published} <time datetime="${story.publishDate.slice(0, 10)}">${longDate(story.publishDate, locale)}</time></p>`;

/** The story after this one, from the last back to the first. */
export const next = (story, stories, label, { to }) => {
  const at = stories.indexOf(story);
  if (at < 0 || stories.length < 2) return "";
  const other = stories[(at + 1) % stories.length];
  return html`<section class="sec paper rel end" data-line="${BLUE}" style="padding-top:clamp(40px,6vw,90px)">${point("right:var(--edge);top:0", "x")}${point("left:50%;top:0", "y")}
<div class="wrap"><a class="next" href="${to(pathOf(other))}">${point("left:50%;top:24px", "x")}<small>${label}</small><strong>${other.title}</strong>${go}</a></div></section>`;
};

/** Dark rows: a title on the left and its text on the right. */
export const rows = (items) =>
  items.map(
    ({ title, body, level = 2 }) =>
      html`<div class="row">${level === 2 ? html`<h2>${title}</h2>` : html`<h3>${title}</h3>`}<div class="txt">${body}</div></div>`,
  );

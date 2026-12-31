import { LOCALES, pathIn, texts } from "./i18n.js";

// Stories with an address of their own.
const PAGES = {
  "about-us": "/about-us",
  "newesis-srl-privacy-policy": "/privacy-policy",
};

export const FORM_PATH = "/story/work-with-us#apply";

/** The path of a story, without the language. */
export const pathOf = (story) => PAGES[story.slug] || `/story/${story.slug}`;

/** Paths of the site before this one, still in links and search engines. */
export const OLD_PATHS = {
  "/contact-us": FORM_PATH,
  "/forms/work-with-us": FORM_PATH,
  "/forms/contact-us": FORM_PATH,
  "/index": "/",
};

/** Knows where a link written in a content goes, in a language. */
export const createLinks = (contents, locale, siteUrl) => {
  const own = new URL(siteUrl).hostname.replace(/^www\./, "");
  return (href) => {
    let url;
    try {
      url = new URL(href, siteUrl);
    } catch {
      return null;
    }
    if (url.protocol === "mailto:" || url.protocol === "tel:") return { href };
    if (url.protocol !== "https:" && url.protocol !== "http:") return null;
    if (url.hostname.replace(/^www\./, "") !== own) {
      return { href, external: true };
    }
    let path = url.pathname.replace(/\/+$/, "") || "/";
    let language = locale;
    for (const other of LOCALES) {
      if (path === `/${other}` || path.startsWith(`/${other}/`)) {
        path = path.slice(other.length + 1) || "/";
        language = other;
      }
    }
    const old = OLD_PATHS[path];
    if (old) {
      return { href: pathIn(language, old), title: texts[locale].workWithUs };
    }
    const [, name] = /^\/story\/([^/]+)$/.exec(path) || [];
    const story = name && contents.find(decodeURIComponent(name));
    if (story) {
      return {
        href: pathIn(language, pathOf(story)) + url.hash,
        title: story.title,
      };
    }
    return { href: pathIn(language, path) + url.hash };
  };
};

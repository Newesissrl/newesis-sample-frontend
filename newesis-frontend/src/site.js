// From an address to its page.
import { LOCALES, pathIn } from "./i18n.js";
import { siteFor, layout } from "./layout.js";
import { OLD_PATHS, pathOf } from "./links.js";
import {
  clients,
  home,
  notFound,
  notTranslated,
  storyPage,
  unavailable,
  withPrinter,
} from "./pages.js";
import { escape } from "./html.js";

const STORIES_WITH_PATH = {
  "/about-us": "about-us",
  "/privacy-policy": "newesis-srl-privacy-policy",
};

const redirect = (location, status = 301) => ({ status, location });

/** "/it/story/x" as { locale: "it", path: "/story/x" }. */
export const parsePath = (pathname) => {
  const [, first] = pathname.split("/");
  const locale = LOCALES.find((name) => name === first && name !== "en");
  return locale
    ? { locale, path: pathname.slice(locale.length + 1) || "/" }
    : { locale: "en", path: pathname };
};

const decode = (text) => {
  try {
    return decodeURIComponent(text);
  } catch {
    return null;
  }
};

/**
 * The answer to an address: { status, body } or { status, location }.
 * `options` are the ones of the site: siteUrl, wsUrl, version.
 */
export const respond = (address, contents, options) => {
  const { locale, path } = parsePath(address.pathname);
  const asked = address.searchParams.get("locale");
  const year = new Date().getFullYear();
  const language = (name) =>
    withPrinter(
      siteFor({ ...options, locale: name, contents: contents?.[name], year }),
    );

  const render = (page, status = 200, name = locale) => ({
    status,
    body: layout(
      { locales: LOCALES, path: "/", ...page },
      siteFor({
        ...options,
        locale: name,
        contents: contents?.[name],
        year,
      }),
    ),
  });

  if (!contents)
    return render(unavailable(siteFor({ ...options, locale, year })), 503);

  // Addresses with ?locale=, .html or a final slash.
  const short = path.replace(/(?<=.)\/+$/, "").replace(/\.html$/, "");
  const wanted = LOCALES.includes(asked) ? asked : locale;
  const clean = OLD_PATHS[short] || short;
  const target = pathIn(wanted, clean);
  if (target !== address.pathname) return redirect(target);

  const site = language(locale);
  if (path === "/") return render(home(site));
  if (path === "/projects") return render(clients(site));

  const name =
    STORIES_WITH_PATH[path] ||
    decode(/^\/story\/([^/]+)$/.exec(path)?.[1] || "");
  if (!name) return render(notFound(site), 404);

  const inLocales = LOCALES.filter((other) => contents[other].find(name));
  const story = contents[locale].find(name);
  if (story) {
    // Old addresses have the ID.
    if (pathOf(story) !== path) return redirect(pathIn(locale, pathOf(story)));
    return render({ ...storyPage(story, site), locales: inLocales });
  }
  if (inLocales.length) {
    const [other] = inLocales;
    return render(
      {
        ...notTranslated(
          site,
          pathIn(other, pathOf(contents[other].find(name))),
        ),
        path: pathOf(contents[other].find(name)),
        locales: inLocales,
      },
      404,
    );
  }
  return render(notFound(site), 404);
};

export const sitemap = (contents, siteUrl) => {
  const pages = new Map([
    ["/", { locales: LOCALES }],
    ["/projects", { locales: LOCALES }],
  ]);
  for (const locale of LOCALES) {
    for (const story of contents[locale].all) {
      const path = pathOf(story);
      const page = pages.get(path) || { locales: [], updated: story.updatedAt };
      page.locales.push(locale);
      pages.set(path, page);
    }
  }
  const address = (locale, path) => escape(siteUrl + pathIn(locale, path));
  const urls = [...pages].flatMap(([path, { locales, updated }]) => {
    const languages = locales.map(
      (locale) =>
        `<xhtml:link rel="alternate" hreflang="${locale}" href="${address(locale, path)}"/>`,
    );
    return locales.map(
      (locale) =>
        `<url><loc>${address(locale, path)}</loc>${languages.join("")}${
          updated ? `<lastmod>${escape(updated.slice(0, 10))}</lastmod>` : ""
        }</url>`,
    );
  });
  return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">
${urls.join("\n")}
</urlset>
`;
};

export const robots = (siteUrl) =>
  `User-agent: *\nAllow: /\n\nSitemap: ${siteUrl}/sitemap.xml\n`;

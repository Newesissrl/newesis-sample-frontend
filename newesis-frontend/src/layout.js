import { html, raw } from "./html.js";
import { previewOf } from "./images.js";
import * as icons from "./icons.js";
import {
  DEFAULT_LOCALE,
  LOCALES,
  TITLE_SUFFIX,
  pathIn,
  texts,
} from "./i18n.js";
import { pathOf } from "./links.js";

const PEC = "newesis@messaggipec.it";
const PHONE = html`<a href="tel:+3901119620569">+39 011 1962 0569</a>`;
const ADDRESS = html`<strong>Newesis Srl</strong>Via Principi d'Acaja, 44<br>10138 Torino Italy<br>${PHONE}`;
const PROFILES = {
  linkedin: "https://www.linkedin.com/company/newesissrl/",
  youtube: "https://www.youtube.com/@newesissrl",
  x: "https://x.com/newesissrl",
};

const organization = (siteUrl) => ({
  "@context": "https://schema.org",
  "@type": "Organization",
  name: "Newesis Srl",
  url: siteUrl,
  logo: `${siteUrl}/assets/img/icon-512.png`,
  slogan: "Be Professional Have Fun!",
  vatID: "IT12028300015",
  telephone: "+39 011 1962 0569",
  address: {
    "@type": "PostalAddress",
    streetAddress: "Via Principi d'Acaja, 44",
    postalCode: "10138",
    addressLocality: "Torino",
    addressCountry: "IT",
  },
  sameAs: Object.values(PROFILES),
});

const current = (yes) => yes && raw(' aria-current="page"');

const languages = (page, { locale, t }, style) =>
  html`<div class="lang" role="group" aria-label="${t.language}"${style && html` style="${style}"`}>${[
    "it",
    "en",
  ].map(
    (other, i) =>
      html`${i > 0 && html`<span aria-hidden="true">|</span>`}<a href="${pathIn(
        other,
        page.locales.includes(other) ? page.path : "/",
      )}" lang="${other}" hreflang="${other}"${other === locale && raw(' aria-current="true"')}>${other}</a>`,
  )}</div>`;

const head = (page, { locale, t, contents, siteUrl, version, wsUrl }) => {
  const title = page.fullTitle || `${page.title} | ${TITLE_SUFFIX}`;
  const address = (other) =>
    siteUrl + pathIn(other, page.path).replace(/^\/$/, "/");
  return html`<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>${title}</title>
<meta name="description" content="${page.description}">
${
  page.noindex
    ? html`<meta name="robots" content="noindex">`
    : html`<link rel="canonical" href="${address(locale)}">${LOCALES.filter(
        (other) => page.locales.includes(other),
      ).map(
        (other) =>
          html`<link rel="alternate" hreflang="${other}" href="${address(other)}">`,
      )}${
        page.locales.includes(DEFAULT_LOCALE) &&
        html`<link rel="alternate" hreflang="x-default" href="${address(DEFAULT_LOCALE)}">`
      }`
}
<meta property="og:type" content="website"><meta property="og:site_name" content="Newesis Srl"><meta property="og:locale" content="${t.ogLocale}">
<meta property="og:title" content="${title}"><meta property="og:description" content="${page.description}"><meta property="og:url" content="${address(locale)}"><meta property="og:image" content="${page.preview || previewOf(contents?.video?.thumb) || `${siteUrl}/assets/img/icon-512.png`}">
<meta name="twitter:card" content="summary_large_image"><meta name="theme-color" content="#f3f3f3">
<link rel="icon" href="/favicon.ico" sizes="32x32"><link rel="icon" href="/assets/img/icon.svg" type="image/svg+xml"><link rel="apple-touch-icon" href="/assets/img/icon-180.png">
<link rel="stylesheet" href="/assets/css/site.css?v=${version}"><link rel="stylesheet" href="/assets/css/extra.css?v=${version}">
${
  page.path === "/" &&
  html`<script type="application/ld+json">${raw(
    JSON.stringify(organization(siteUrl)).replace(/</g, "\\u003c"),
  )}</script>`
}
<script src="/assets/js/site.js?v=${version}" defer></script>
${
  wsUrl &&
  html`<script src="/assets/js/alerts.js?v=${version}" type="module" data-ws="${wsUrl}" data-close="${t.closeAlert}"></script>`
}
</head>`;
};

const header = (page, site) => {
  const { t, contents, to } = site;
  const active = (path) => current(page.path === path);
  const handbook = contents?.handbooks[0];
  const work = "/story/work-with-us";
  const list = (title, stories) =>
    stories.length > 0 &&
    html`<div><h2>${title}</h2><ul>${stories.map(
      (story) =>
        html`<li><a href="${to(pathOf(story))}"${active(pathOf(story))}>${story.title}</a></li>`,
    )}</ul></div>`;
  return html`<header class="top"><div class="top-in">
<a class="brand" href="${to("/")}" aria-label="${t.homeLabel}">${icons.logo}</a>
<nav class="top-nav" aria-label="${t.mainMenu}"><a href="${to("/about-us")}"${active("/about-us")}>${t.aboutUs}</a><a href="${to(work)}"${active(work)}>${t.workWithUs}</a></nav>
${languages(page, site)}
<button class="burger" type="button" aria-expanded="false" aria-controls="menu" aria-label="${t.openMenu}" data-open="${t.openMenu}" data-close="${t.closeMenu}"><i></i><i></i></button>
</div></header>
<div class="menu" id="menu"><nav class="wrap menu-in" aria-label="${t.mainMenu}">
<div class="menu-main"><ul><li><a href="${to("/about-us")}"${active("/about-us")}>${t.aboutUs}</a></li><li><a href="${to("/projects")}"${active("/projects")}>${t.clients}</a></li><li><a href="${to(work)}"${active(work)}>${t.workWithUs}</a></li>${
    handbook &&
    html`<li><a href="${to(pathOf(handbook))}"${active(pathOf(handbook))}>${t.handbook}</a></li>`
  }</ul>
<address>${ADDRESS}<br><a href="mailto:${PEC}">${PEC}</a></address>${languages(page, site, "margin-top:20px")}</div>
${list(t.services, contents?.services || [])}
${list(t.people, contents?.persons || [])}
</nav></div>`;
};

const footer = (
  page,
  { t, to, year },
) => html`<footer class="foot rel" data-line="#2f6aa5"><i class="wp" style="left:0;top:clamp(20px,2.4vw,34px)" data-k="x"></i><div class="wrap">
<a class="foot-logo" href="${to("/")}" aria-label="${t.homeLabel}">${icons.logoShort}<i class="wp" style="left:2.34%;top:0" data-k="y"></i><i class="wp" style="left:0;top:38%" data-k="x"></i></a>
<p class="tag"><span>Be Professional</span><i></i><span>Have Fun!</span></p>
<div class="foot-grid">
<address>${ADDRESS}</address>
<ul>${Object.entries(PROFILES).map(
  ([name, address]) =>
    html`<li><a href="${address}" target="_blank" rel="noopener">${t[name]}</a></li>`,
)}</ul>
<p>${t.vat}<br>capitale sociale 10.000 euro I.V.<br>pec: <a href="mailto:${PEC}">${PEC}</a></p>
<div><p>© ${year} Newesis Srl<br><a href="${to("/privacy-policy")}"${current(page.path === "/privacy-policy")}>${t.privacyPolicy}</a></p><a class="up" href="#main" style="margin-top:14px">${t.toTop}${icons.arrow}</a></div>
</div></div></footer>`;

/** The whole document of a page. */
export const layout = (page, site) =>
  html`<!doctype html>
<html lang="${site.locale}">
${head(page, site)}
<body>
<a class="skip" href="#main">${site.t.skip}</a>
${header(page, site)}
${page.main}
${footer(page, site)}
</body>
</html>
`.toString();

export const siteFor = ({
  locale,
  contents,
  siteUrl,
  wsUrl,
  version,
  year,
}) => ({
  locale,
  t: texts[locale],
  contents,
  siteUrl,
  wsUrl,
  version,
  year,
  to: (path) => pathIn(locale, path),
});

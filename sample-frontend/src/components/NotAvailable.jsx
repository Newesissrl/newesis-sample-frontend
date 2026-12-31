import React, { useEffect, useState } from "react";
import { Helmet } from "react-helmet";
import API from "../utils/api";
import { getLocale, LOCALES } from "../utils/locale";

const TEXTS = {
  en: {
    unavailable: "This page isn't available in English.",
    missing: "Page not found.",
    read: "Read it in English",
    home: "Go to the homepage",
  },
  it: {
    unavailable: "Questa pagina non è disponibile in italiano.",
    missing: "Pagina non trovata.",
    read: "Leggila in italiano",
    home: "Vai alla homepage",
  },
};

/**
 * Instead of a story that the site doesn't have in this language: links to
 * the languages that have it. `path` is its address, when it isn't /story/.
 */
const NotAvailable = ({ slug, path }) => {
  const locale = getLocale();
  const [others, setOthers] = useState(null);

  useEffect(() => {
    let isCurrent = true;
    Promise.all(
      LOCALES.filter((other) => other !== locale).map((other) =>
        API.fetchStory(slug, other).then(
          (story) => story && other,
          () => null,
        ),
      ),
    ).then((found) => isCurrent && setOthers(found.filter(Boolean)));
    return () => {
      isCurrent = false;
    };
  }, [slug, locale]);

  if (!others) {
    return null;
  }
  const title = others.length
    ? TEXTS[locale].unavailable
    : TEXTS[locale].missing;
  const address = path || `/story/${encodeURIComponent(slug)}`;
  return (
    <section className="pt-8 pb-10">
      <Helmet>
        <title>{title}</title>
        <meta name="robots" content="noindex" />
      </Helmet>
      <h1 className="text-3xl font-bold pb-8">{title}</h1>
      {others.map((other) => (
        <p key={other} className="pb-4">
          <a
            href={`${address}?locale=${other}`}
            hrefLang={other}
            lang={other}
            className="text-blue-600 hover:underline"
          >
            {TEXTS[other].read}
          </a>
        </p>
      ))}
      <p>
        <a href="/" className="text-blue-600 hover:underline">
          {TEXTS[locale].home}
        </a>
      </p>
    </section>
  );
};

export default NotAvailable;

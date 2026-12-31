// The contents, from the REST API of Mzinga. They are read together, kept in
// memory and refreshed in the background: a page never waits for the API, and
// the site stays up when the API doesn't answer.
import { config } from "./config.js";
import { LOCALES } from "./i18n.js";
import { clean } from "./richtext.js";

const hasTag = (story, slug) =>
  (story.tags || []).some((tag) => tag?.slug === slug);

/**
 * The place chosen by the editors: the number in a tag like `order-020`.
 * Stories without it go after the others, the last published first.
 */
export const placeOf = (story) => {
  for (const tag of story.tags || []) {
    const match = /^order-(\d+)$/.exec(tag?.slug || "");
    if (match) return Number(match[1]);
  }
  return Infinity;
};

export const byPlace = (a, b) => {
  const [placeA, placeB] = [placeOf(a), placeOf(b)];
  if (placeA !== placeB) return placeA - placeB;
  return dateOf(b).localeCompare(dateOf(a)) || a.title.localeCompare(b.title);
};

const dateOf = (item) => item.publishDate || item.createdAt || "";

const isPage = (story) => hasTag(story, "pages");

/** The contents of one language, sorted and grouped the way pages use them. */
export const arrange = (stories, forms, videos = []) => {
  const shown = stories
    .filter((story) => story.slug && story.title && !story.isPrivate)
    .map((story) => ({
      ...story,
      title: clean(story.title).trim(),
      summary: clean(story.summary || "").trim(),
    }))
    .sort(byPlace);
  const tagged = (tag) =>
    shown.filter((story) => hasTag(story, tag) && !isPage(story));
  const people = shown.filter((story) => hasTag(story, "people"));
  return {
    services: tagged("services"),
    // The page of the open positions is among the people, after everybody.
    persons: people.filter((story) => !isPage(story)),
    positions: people.find(isPage),
    projects: tagged("projects"),
    jobs: shown.filter((story) => hasTag(story, "jobs")),
    handbooks: tagged("handbook"),
    // The last published of the videos for the home page.
    video: videos
      .filter((video) => hasTag(video, "homepagevideo") && !video.isPrivate)
      .sort((a, b) => dateOf(b).localeCompare(dateOf(a)))[0],
    forms: new Map(forms.map((form) => [form.id, form])),
    // Links and old addresses use the ID, too.
    find: (slugOrId) =>
      shown.find((story) => story.slug === slugOrId || story.id === slugOrId),
    all: shown,
  };
};

const read = async (collection, locale) => {
  const docs = [];
  for (let page = 1; page;) {
    const res = await fetch(
      `${config.apiUrl}/api/${collection}?limit=100&depth=1&sort=slug&page=${page}&locale=${locale}`,
      { signal: AbortSignal.timeout(20000) },
    );
    if (!res.ok) throw new Error(`${collection} (${locale}): ${res.status}`);
    const body = await res.json();
    docs.push(...body.docs);
    page = body.hasNextPage ? page + 1 : 0;
  }
  return docs;
};

const load = async () => {
  const languages = await Promise.all(
    LOCALES.map(async (locale) => {
      const collections = ["stories", "forms", "videos"];
      const all = collections.map((name) => read(name, locale));
      return [locale, arrange(...(await Promise.all(all)))];
    }),
  );
  const contents = Object.fromEntries(languages);
  // An API that suddenly has nothing is a problem, not an empty site.
  if (!LOCALES.some((locale) => contents[locale].all.length)) {
    throw new Error("no stories");
  }
  return contents;
};

/** Reads the contents with `loader`, and again when they are too old. */
export const createStore = (
  loader = load,
  { maxAge = config.cacheSeconds * 1000, now = Date.now } = {},
) => {
  let current = null;
  let readAt = -Infinity;
  let running = null;

  const refresh = () => {
    running ??= loader()
      .then((contents) => {
        current = contents;
      })
      .catch((error) => {
        console.error(`Contents not refreshed: ${error.message}`);
      })
      .finally(() => {
        readAt = now();
        running = null;
      });
    return running;
  };

  return {
    /** The contents, or null when they were never read. */
    async get() {
      if (!current) await refresh();
      else if (now() - readAt > maxAge) refresh();
      return current;
    },
    ready: () => current !== null,
  };
};

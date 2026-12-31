import qs from "qs";

export const LOCALES = ["en", "it"];
const STORAGE_KEY = "locale";

const known = (locale) => (LOCALES.includes(locale) ? locale : undefined);

/**
 * Language of the page: `?locale=` in the address, then the last choice, then
 * English. The one in the address is remembered for the next pages.
 */
export const getLocale = () => {
  const requested = known(
    qs.parse(window.location.search, { ignoreQueryPrefix: true }).locale,
  );
  if (requested) {
    window.localStorage.setItem(STORAGE_KEY, requested);
    return requested;
  }
  return known(window.localStorage.getItem(STORAGE_KEY)) || LOCALES[0];
};

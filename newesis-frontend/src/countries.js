// Part of the site on purpose: a form with a required country must not depend
// on another service, nor on the languages installed in the image.
import { readFileSync } from "node:fs";

const countries = JSON.parse(
  readFileSync(new URL("./countries.json", import.meta.url), "utf8"),
);

export const countriesOf = (locale) =>
  countries[locale].map(([value, label]) => ({ value, label }));

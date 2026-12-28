import { getCountries } from "./countries";

test("has every country once, each with a name", () => {
  const countries = getCountries("en");
  expect(countries).toHaveLength(250);
  expect(new Set(countries.map((c) => c.code)).size).toBe(250);
  expect(countries.filter((c) => !c.name || c.name === c.code)).toEqual([]);
});

test("names and sorts them in the page's language", () => {
  const name = (locale, code) =>
    getCountries(locale).find((c) => c.code === code).name;
  expect(name("en", "DE")).toBe("Germany");
  expect(name("it", "DE")).toBe("Germania");
  const italian = getCountries("it").map((c) => c.name);
  expect(italian).toEqual(
    [...italian].sort((a, b) => a.localeCompare(b, "it")),
  );
});

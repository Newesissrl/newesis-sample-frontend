import { getLocale } from "./locale";

const open = (address) => window.history.pushState({}, "", address);

describe("getLocale", () => {
  beforeEach(() => {
    window.localStorage.clear();
    open("/");
  });

  it("is English by default", () => {
    expect(getLocale()).toBe("en");
  });

  it("uses the last choice", () => {
    window.localStorage.setItem("locale", "it");
    expect(getLocale()).toBe("it");
  });

  it("prefers the language in the address and remembers it", () => {
    window.localStorage.setItem("locale", "en");
    open("/story/why-mzinga?locale=it");
    expect(getLocale()).toBe("it");
    open("/");
    expect(getLocale()).toBe("it");
  });

  it("ignores languages the site doesn't have", () => {
    open("/?locale=xx");
    expect(getLocale()).toBe("en");
    expect(window.localStorage.getItem("locale")).toBeNull();
  });
});

import React from "react";
import { act } from "react";
import { createRoot } from "react-dom/client";
import NotAvailable from "./NotAvailable";

const open = (address) => window.history.pushState({}, "", address);
const siteHas = (...locales) => {
  global.fetch = jest.fn(async (url) => {
    const ok = locales.some((locale) => url.endsWith(`?locale=${locale}`));
    return { ok, json: async () => ({ id: "1", title: "One" }) };
  });
};

const show = async (element) => {
  const page = document.createElement("div");
  await act(async () => createRoot(page).render(element));
  return page;
};

describe("NotAvailable", () => {
  beforeAll(() => {
    global.IS_REACT_ACT_ENVIRONMENT = true;
  });
  beforeEach(() => window.localStorage.clear());

  it("links to the language that has the page", async () => {
    open("/story/one?locale=it");
    siteHas("en");
    const page = await show(<NotAvailable slug="one" />);
    expect(page.textContent).toContain(
      "Questa pagina non è disponibile in italiano.",
    );
    const link = page.querySelector("a[hreflang=en]");
    expect(link.textContent).toBe("Read it in English");
    expect(link.getAttribute("href")).toBe("/story/one?locale=en");
  });

  it("says when no language has it", async () => {
    open("/story/one?locale=en");
    siteHas();
    const page = await show(<NotAvailable slug="one" />);
    expect(page.textContent).toContain("Page not found.");
    expect(page.querySelector("a[hreflang]")).toBeNull();
  });
});

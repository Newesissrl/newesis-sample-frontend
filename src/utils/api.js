import qs from "qs";
import { getEnvKey } from "./envUtils";
import { getLocale } from "./locale";

const apiBaseUrl = getEnvKey(
  "REACT_APP_API_BASE_URL",
  "https://api-newesiscorporate.mzinga.io",
);
const API = {
  fetchSingleAsJson: async function (endpoint, id, locale = getLocale()) {
    const req = await fetch(
      `${apiBaseUrl}/api/${endpoint}/${id}?locale=${locale}`,
    );
    return await req.json();
  },
  fetchAsJson: async function (endpoint, query, otherQs, locale = getLocale()) {
    const stringifiedQuery = qs.stringify(
      {
        where: query,
        ...(otherQs || {}),
      },
      { addQueryPrefix: true },
    );
    const req = await fetch(
      `${apiBaseUrl}/api/${endpoint}${stringifiedQuery}&sort=-updatedAt&locale=${locale}`,
    );
    return await req.json();
  },
  fetchBySlugAsJson: async function (endpoint, locale = getLocale(), slug) {
    const req = await fetch(
      `${apiBaseUrl}/api/${endpoint}/byslug/${slug}?locale=${locale}`,
    );
    return await req.json();
  },
  /**
   * The story with this slug or ID, or null when the site doesn't have it in
   * this language: Mzinga publishes each language on its own.
   */
  fetchStory: async function (slugOrId, locale = getLocale()) {
    const name = encodeURIComponent(slugOrId);
    for (const path of [`byslug/${name}`, name]) {
      const res = await fetch(
        `${apiBaseUrl}/api/stories/${path}?locale=${locale}`,
      );
      if (res.ok) {
        return await res.json();
      }
    }
    return null;
  },
  post: async function (endpoint, locale = getLocale(), data) {
    const req = await fetch(`${apiBaseUrl}/api/${endpoint}?locale=${locale}`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(data),
    });
    return await req.json();
  },
  getUploadsUrl: function (thumb, size) {
    if (size && thumb.sizes[size]) {
      return `${apiBaseUrl}/uploads/media/${thumb.sizes[size].filename}`;
    }
    return `${apiBaseUrl}/uploads/media/${thumb.filename}`;
  },
};
export default API;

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

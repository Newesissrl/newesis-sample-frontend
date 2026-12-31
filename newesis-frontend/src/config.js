const url = (name, fallback) =>
  (process.env[name] || fallback).replace(/\/+$/, "");

export const config = {
  port: Number(process.env.PORT || 3000),
  // Where the contents come from.
  apiUrl: url("API_BASE_URL", "https://api-newesiscorporate.mzinga.io"),
  // Live alerts. Empty: the site doesn't show them.
  wsUrl: process.env.WS_BASE_URL || "",
  // The public address, for search engines and previews.
  siteUrl: url("SITE_URL", "https://www.newesis.com"),
  // How long contents are used before asking Mzinga again.
  cacheSeconds: Number(process.env.CACHE_SECONDS || 60),
};

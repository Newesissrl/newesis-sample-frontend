// The images of the design: portraits, logos and photos cut and compressed for
// this site, each made from the image a story had in Mzinga (`thumb`). When the
// editors change the image of a story, or publish a new one, the site shows
// theirs.
import { readFileSync } from "node:fs";

const designed = JSON.parse(
  readFileSync(new URL("./images.json", import.meta.url), "utf8"),
);

const asset = (path) => `/assets/${path}`;

const fromDesign = (image, locale) => ({
  src: asset(image.src),
  srcset: image.srcset
    ?.map(([path, width]) => `${asset(path)} ${width}w`)
    .join(", "),
  width: image.width,
  height: image.height,
  alt: image.alt[locale],
  logo: Boolean(image.logo),
  background: image.background,
});

// The image service in front of Mzinga makes smaller copies, in the lightest
// format the browser accepts.
const WIDTHS = [480, 960, 1440];
const inWidth = (url, width) =>
  url.replace(
    "/uploads/media/",
    `/cdn-cgi/image/w=${width},fit=scale-down,format=auto/uploads/media/`,
  );

/** An image that the editors put in Mzinga. */
export const fromMzinga = ({ url, width, height, alt, mimeType }) => ({
  src: mimeType === "image/svg+xml" ? url : inWidth(url, 960),
  srcset:
    url.includes("/uploads/media/") && mimeType !== "image/svg+xml"
      ? WIDTHS.map((size) => `${inWidth(url, size)} ${size}w`).join(", ")
      : undefined,
  width,
  height,
  alt: alt || "",
});

/** The image of a story; `portrait` is the one of a card among the people. */
export const imageOf = (story, locale, { portrait = false } = {}) => {
  const image = designed[story.slug];
  const { thumb } = story;
  if (image && (!thumb || thumb.filename === image.thumb)) {
    return fromDesign((portrait && image.portrait) || image, locale);
  }
  if (!thumb?.url) return null;
  const logo = (story.tags || []).some((tag) => tag?.slug === "projects");
  return {
    ...fromMzinga(thumb),
    alt: thumb.alt || story.title,
    logo,
    background: logo
      ? thumb.background === "black"
        ? "#000"
        : "#fff"
      : undefined,
  };
};

/** The image of a story in the previews of social networks. */
export const previewOf = (story) => {
  const image = story && designed[story.slug];
  return image?.og && (!story.thumb || story.thumb.filename === image.thumb)
    ? asset(image.og)
    : asset("img/og-newesis.jpg");
};

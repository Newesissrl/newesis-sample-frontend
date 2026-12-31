// The images of the contents. They are all in Mzinga: this site has only its
// own icon. The image service in front of Mzinga makes each size from the
// original, with the settings that the editors gave to the image.
const hasTag = (story, slug) =>
  (story.tags || []).some((tag) => tag?.slug === slug);

/** The names of the files can have spaces. */
export const addressOf = (url) => new URL(url).href;

const withOptions = (url, options) =>
  addressOf(url).replace(
    "/uploads/media/",
    `/cdn-cgi/image/${Object.entries(options)
      .filter(([, value]) => value !== undefined)
      .map(([name, value]) => `${name}=${value}`)
      .join(",")}/uploads/media/`,
  );

/** What the editors cut off, unless it is nothing. */
const cutOf = ({ trim }) =>
  /^\d+(;\d+){3}$/.test(trim || "") && trim !== "0;0;0;0" ? trim : undefined;

/** The part to keep when the shape changes: "auto", or a point like 0.5x0.3. */
const centreOf = ({ gravity }) =>
  /^[01](\.\d+)?x[01](\.\d+)?$/.test(gravity || "") ? gravity : "auto";

/** The address of the image in each width, for the browser to choose. */
const inWidths = (widths, inWidth) => ({
  src: inWidth(widths.at(-1)),
  srcset: widths.map((width) => `${inWidth(width)} ${width}w`).join(", "),
});

/** The whole image. */
export const whole = (media) => ({
  ...inWidths([480, 960, 1440], (width) =>
    withOptions(media.url, {
      w: width,
      fit: "scale-down",
      trim: cutOf(media),
      format: "auto",
    }),
  ),
  // With a cut the shape is another: the styles decide it.
  ...(!cutOf(media) && { width: media.width, height: media.height }),
  alt: media.alt || "",
});

/** A person: upright, around the point of interest. */
const portrait = (media) => ({
  ...inWidths([440, 880], (width) =>
    withOptions(media.url, {
      w: width,
      h: Math.round((width * 4.9) / 4),
      fit: "cover",
      g: centreOf(media),
      trim: cutOf(media),
      format: "auto",
    }),
  ),
  width: 880,
  height: 1078,
});

/** A logo, without the empty space around it. */
const mark = (media) => {
  const isOnBlack = media.background === "black";
  return {
    src: withOptions(media.url, {
      w: 640,
      h: 400,
      fit: "contain",
      trim: "border",
      // A box that is almost white would show on the white card.
      brightness: isOnBlack ? undefined : 1.035,
      format: "auto",
    }),
    logo: true,
    background: isOnBlack ? "#000" : "#fff",
  };
};

/** Clients have a logo; another story has one when it asks for space around. */
const isLogo = (story) =>
  hasTag(story, "projects") ||
  (story.thumb.fit === "pad" && !hasTag(story, "people"));

/** The image of a story; `upright` for the cards of the people. */
export const imageOf = (story, { upright = false } = {}) => {
  const { thumb, title } = story;
  if (!thumb?.url) return null;
  if (isLogo(story)) return { ...mark(thumb), alt: title };
  if (upright || (hasTag(story, "people") && !hasTag(story, "pages"))) {
    return { ...portrait(thumb), alt: title };
  }
  return whole(thumb);
};

/** The preview of a video, in the shape of its frame. */
export const posterOf = (video) =>
  video.thumb?.url &&
  withOptions(video.thumb.url, {
    w: 1280,
    h: 540,
    fit: "cover",
    g: centreOf(video.thumb),
    format: "auto",
  });

/** An image in the previews of social networks. */
export const previewOf = (media, { padded = false } = {}) =>
  media?.url &&
  withOptions(media.url, {
    w: 1200,
    h: 630,
    fit: padded ? "pad" : "cover",
    g: padded ? undefined : centreOf(media),
    background: padded
      ? media.background === "black"
        ? "black"
        : "white"
      : undefined,
    format: "jpeg",
  });

export const previewOfStory = (story) =>
  story.thumb?.url && previewOf(story.thumb, { padded: isLogo(story) });

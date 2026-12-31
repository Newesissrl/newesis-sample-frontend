// The image service in front of Mzinga makes each size from the original, in
// the lightest format the browser accepts.
const WIDTHS = [320, 480, 640, 960, 1280];

const at = (media, options) =>
  media.url.replace(
    "/uploads/media",
    `/cdn-cgi/image/${options.join(",")}/uploads/media`,
  );

/** The media in `width`, whole or, with `isSquare`, cut the way the editors chose. */
const urlOf = (media, width, isSquare) =>
  at(media, [
    `w=${width}`,
    ...(isSquare
      ? [
          `h=${width}`,
          `g=${media.gravity || "auto"}`,
          `fit=${media.fit || "cover"}`,
        ]
      : ["fit=scale-down"]),
    `rotate=${media.rotate || 0}`,
    `trim=${media.trim || "0;0;0;0"}`,
    `background=${media.background || "transparent"}`,
    "format=auto",
  ]);

/** What an <img> needs to show the media sharp on every display. */
export const sourcesOf = (media, { isSquare = false } = {}) => {
  // Bigger than the original isn't sharper.
  const original = isSquare ? Math.min(media.width, media.height) : media.width;
  const smaller = WIDTHS.filter((width) => !original || width <= original);
  const widths = smaller.length ? smaller : [original];
  return {
    src: urlOf(media, widths[Math.min(2, widths.length - 1)], isSquare),
    srcSet: widths
      .map((width) => `${urlOf(media, width, isSquare)} ${width}w`)
      .join(", "),
  };
};

/** The address of the image in the previews of social networks. */
export const previewOf = (media) =>
  at(media, ["w=1200", "h=630", "fit=cover", "g=auto"]);

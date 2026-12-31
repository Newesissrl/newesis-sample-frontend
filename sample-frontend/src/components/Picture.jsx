import React from "react";
import { sourcesOf } from "../utils/pictureHelper";

/** An image of Mzinga: whole, or square in a list where all are the same size. */
export default function Picture({
  media,
  title,
  sizes = "100vw",
  isSquare = false,
  isFirst = false,
}) {
  return (
    <img
      {...sourcesOf(media, { isSquare })}
      sizes={sizes}
      width={isSquare ? 640 : media.width}
      height={isSquare ? 640 : media.height}
      alt={media.alt || title || ""}
      className={`rounded-md ${isSquare ? "aspect-square" : "h-auto"}`}
      loading={isFirst ? "eager" : "lazy"}
      decoding="async"
    />
  );
}

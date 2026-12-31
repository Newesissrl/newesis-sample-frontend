import React from "react";
import { Link } from "react-router-dom";
import Picture from "./Picture";
import ImagePlaceholder from "./ImagePlaceholder";

// The width of a card in the lists, for the choice of the image.
const SIZES =
  "(min-width: 1280px) 290px, (min-width: 1024px) 30vw, (min-width: 640px) 45vw, 85vw";

const Card = ({ item }) => {
  return (
    <Link to={`/story/${item.slug}`} className="block">
      <div className="aspect-square overflow-hidden rounded-md border border-gray">
        {item.thumb ? (
          <Picture
            media={item.thumb}
            title={item.title}
            sizes={SIZES}
            isSquare
          />
        ) : (
          <ImagePlaceholder title={item.title} />
        )}
      </div>
      <h2 className="text-center py-3 text-lg md:text-xl">{item.title}</h2>
    </Link>
  );
};

export default Card;

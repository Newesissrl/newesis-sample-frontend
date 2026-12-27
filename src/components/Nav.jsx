import React from "react";
import {
  topPageUri,
  topPageTitle,
  formPageUri,
  formPageTitle,
  formPageType,
  formPageStorySlug,
} from "../utils/contentFilterHelper";
export default function Nav() {
  // Determine the correct URI based on configuration
  const getFormPageUri = () => {
    if (formPageType === "story" && formPageStorySlug) {
      return `/story/${formPageStorySlug}`;
    }
    return formPageUri;
  };
  return (
    <nav id="navigation">
      <ul className="mt-4 flex justify-end px-4">
        <li className="pl-4">
          <a href={topPageUri}>{topPageTitle}</a>
        </li>
      </ul>
      <ul className="mt-4 flex justify-end px-4">
        <li className="pl-4">
          <a href={getFormPageUri()}>{formPageTitle}</a>
        </li>
      </ul>
      <ul className="mt-4 flex justify-end px-4">
        <li className="border-r pr-4">
          <a href="?locale=it">it</a>
        </li>
        <li className="pl-4">
          <a href="?locale=en">en</a>
        </li>
      </ul>
    </nav>
  );
}

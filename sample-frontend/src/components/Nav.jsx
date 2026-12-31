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
      <ul className="flex flex-col items-end gap-x-8 gap-y-3 md:flex-row md:items-center">
        <li>
          <a href={topPageUri}>{topPageTitle}</a>
        </li>
        <li>
          <a href={getFormPageUri()}>{formPageTitle}</a>
        </li>
        <li className="flex">
          <a href="?locale=it" className="border-r pr-4">
            it
          </a>
          <a href="?locale=en" className="pl-4">
            en
          </a>
        </li>
      </ul>
    </nav>
  );
}

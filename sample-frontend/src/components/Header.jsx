import React from "react";
import Nav from "./Nav";
export default function Header() {
  return (
    <header className="border-b-2 border-sky-400">
      <div className="page-width flex items-center justify-between gap-4 py-2">
        <a href="/" className="block shrink-0 w-28 md:w-36">
          <img
            src="/Site_Logo.png"
            alt="Mzinga.io - powered by Newesis Srl"
            width="500"
            height="500"
          />
        </a>
        <Nav />
      </div>
    </header>
  );
}

import React from "react";
export default function Footer() {
  return (
    <footer className="border-t-2 border-sky-400 mt-8 lg:mt-20 pt-6 pb-8 bg-white text-black">
      <div className="page-width grid sm:grid-cols-2 lg:grid-cols-4 gap-x-4 gap-y-6">
        <h3 className="text-xl font-bold sm:col-span-2 lg:col-span-4">
          Newesis Srl
        </h3>
        <div>
          Via Principi d'Acaja, 44
          <br />
          10138 Torino Italy <br />
          +39 011 1962 0569
        </div>
        <div>
          <a
            href="https://www.linkedin.com/company/newesissrl/"
            target="_blank"
            rel="noopener noreferrer"
          >
            LinkedIn Page
          </a>
          <br />
          <a
            href="https://www.youtube.com/@newesissrl"
            target="_blank"
            rel="noopener noreferrer"
          >
            YouTube Channel
          </a>{" "}
          <br />
          <a
            href="https://x.com/newesissrl"
            target="_blank"
            rel="noopener noreferrer"
          >
            X Account
          </a>
        </div>
        <div className="lg:text-center">
          PIVA 12028300015
          <br />
          capitale sociale 10.000 euro I.V.
          <br />
          pec:{" "}
          <a
            className="underline underline-offset-2"
            href="mailto:newesis@messaggipec.it"
          >
            newesis@messaggipec.it
          </a>
        </div>
        <div className="lg:text-right">
          &copy; {new Date().getFullYear()} Newesis Srl
          <br />
          <a className="underline underline-offset-2" href="/privacy-policy">
            Privacy policy
          </a>
        </div>
      </div>
    </footer>
  );
}

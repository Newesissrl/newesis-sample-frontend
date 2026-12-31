import React, { useEffect, useState } from "react";
import { getLocale } from "../utils/locale";
import API from "../utils/api";
import ReactHtmlParser from "react-html-parser";
import { Helmet } from "react-helmet";
import Picture from "../components/Picture";
import { previewOf } from "../utils/pictureHelper";
import { titleSuffix, topPageSlug } from "../utils/contentFilterHelper";

export default function AboutUs() {
  const [item, setItem] = useState(null);
  const [media, setMedia] = useState(false);
  const locale = getLocale();
  useEffect(() => {
    const fetchData = async () => {
      try {
        const res = await API.fetchBySlugAsJson("stories", locale, topPageSlug);
        if (!res) {
          return;
        }

        setMedia(res.body?.[1]?.media || res.thumb || false);
        setItem(res);
      } catch (e) {
        console.log(e);
      }
    };
    fetchData();
  }, [locale]);
  return (
    item && (
      <React.Fragment>
        <Helmet>
          <title>
            {item.title} | {titleSuffix}
          </title>
          {item.meta.description && (
            <meta name="description" content={item.meta.description} />
          )}
          {item.meta.image && (
            <meta property="og:image" content={previewOf(item.meta.image)} />
          )}
        </Helmet>
        <h1 className="page-title">{item.title}</h1>
        <section className="grid grid-cols-12 gap-x-8 gap-y-6 pb-10">
          <div className="story-image">
            {media ? (
              <Picture
                media={media}
                title={item.title}
                sizes="(min-width: 1024px) 405px, (min-width: 768px) 40vw, 100vw"
                isFirst
              />
            ) : (
              <img
                src="/Image_Placeholder.png"
                alt={item.title}
                className="rounded-xl"
              />
            )}
          </div>

          {/* summary section  */}
          <div className="story-text">
            {item.body.map((b) => {
              let render = [];

              if (b.columns) {
                render = [].concat(
                  b.columns.map((c) => {
                    return (
                      <div key={c.id} className="body-cols">
                        {ReactHtmlParser(c.serialized.html, true)}
                      </div>
                    );
                  }),
                );
              }
              if (b.video) {
                render.push(
                  <div key={b.id} className="body-medias">
                    <div className="text-xl">
                      {ReactHtmlParser(b.video.excerpt, true)}
                    </div>
                    <video controls>
                      <source src={b.video.url} type={b.video.mimeType} />
                    </video>
                  </div>,
                );
              }
              return render;
            })}
          </div>
        </section>
      </React.Fragment>
    )
  );
}

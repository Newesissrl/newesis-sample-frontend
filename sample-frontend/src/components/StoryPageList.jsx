import React, { useEffect, useState } from "react";
import Card from "./Card";
import { getLocale } from "../utils/locale";
import API from "../utils/api";

const LIMIT = 40;

export default function StoryPageList({ title, query }) {
  const [data, setData] = useState([]);
  const locale = getLocale();

  // All the stories, one page after the other.
  useEffect(() => {
    let isCurrent = true;
    const fetchData = async () => {
      try {
        for (let page = 1; page && isCurrent; ) {
          const res = await API.fetchAsJson(
            "stories",
            query,
            { limit: LIMIT, page },
            locale,
          );
          if (!isCurrent) return;
          const isFirst = page === 1;
          setData((loaded) => [...(isFirst ? [] : loaded), ...res.docs]);
          page = res.nextPage;
        }
      } catch (e) {
        console.log(e);
      }
    };
    fetchData();
    return () => {
      isCurrent = false;
    };
  }, []);

  return (
    data.length > 0 && (
      <React.Fragment>
        {title && <h1 className="page-title">{title}</h1>}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {data.map((item) => (
            <Card key={item.id} item={item} />
          ))}
        </div>
      </React.Fragment>
    )
  );
}

import React, { useEffect, useRef, useState } from "react";
import Card from "./Card";
import { getLocale } from "../utils/locale";
import API from "../utils/api";
import SwiperCore from "swiper";
import { Virtual, Navigation } from "swiper/modules";
import { Swiper, SwiperSlide } from "swiper/react";
import "swiper/css";
import "swiper/css/navigation";
SwiperCore.use([Virtual]);
export default function CardList({ title, query }) {
  const [data, setData] = useState(null);
  const nextPage = useRef(1);

  const locale = getLocale();
  const limit = 10;
  // fetch data when page load
  const fetchNextPage = async () => {
    const page = nextPage.current;
    if (!page) return;
    nextPage.current = null; // one request at a time
    try {
      const res = await API.fetchAsJson(
        "stories",
        query,
        {
          limit,
          page,
        },
        locale,
      );
      setData((loaded) => [...(loaded || []), ...res.docs]);
      nextPage.current = res.nextPage;
    } catch (e) {
      nextPage.current = page;
    }
  };
  useEffect(() => {
    fetchNextPage();
  }, []);
  const onActiveIndexChange = (swiper) => {
    // Several cards are visible: load more one screen before the last card.
    const visible = swiper.slidesPerViewDynamic();
    if (swiper.activeIndex + 2 * visible >= swiper.slides.length) {
      fetchNextPage();
    }
  };
  return (
    data &&
    data.length > 0 && (
      <React.Fragment>
        {title && <h1 className="page-title">{title}</h1>}
        <Swiper
          navigation={true}
          modules={[Navigation]}
          // The edge of the next card shows that there are more.
          slidesPerView={1.15}
          onActiveIndexChange={onActiveIndexChange}
          spaceBetween={16}
          breakpoints={{
            640: { slidesPerView: 2, spaceBetween: 24 },
            1024: { slidesPerView: 3, spaceBetween: 24 },
            1280: { slidesPerView: 4, spaceBetween: 30 },
          }}
        >
          {data.map((item, idx) => (
            <SwiperSlide key={item.id} virtualIndex={idx}>
              <Card item={item} />
            </SwiperSlide>
          ))}
        </Swiper>
      </React.Fragment>
    )
  );
}

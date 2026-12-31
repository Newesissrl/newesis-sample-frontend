import React, { useContext, useEffect } from "react";
import ReactHtmlParser from "react-html-parser";
import { ToastContainer, toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import { SocketContext } from "../utils/socket";
import { getLocale } from "../utils/locale";
import API from "../utils/api";

// Mzinga 2.0 sends localized fields already in the socket's locale (a string);
// the 0.x WSS service sends every locale ({ en, it, ... }).
const localized = (value, locale) => {
  if (value == null || typeof value !== "object") return value;
  return value[locale] || value.en || value.it;
};

// Mzinga 2.0 populates the upload like the REST API (with `url`); 0.x sends the stored document.
const thumbnailUrl = (thumb) =>
  thumb.sizes?.thumbnail?.url ||
  thumb.url ||
  API.getUploadsUrl(thumb, "thumbnail");

const ToastMsg = ({ msg, locale }) => {
  return (
    <>
      <h2 className="text-xl font-bold pt-2 pb-4">
        {ReactHtmlParser(
          localized(msg.title, locale) ||
            "Sorry, missing locale and default language title",
          true,
        )}
      </h2>
      <section className="grid grid-cols-12 pt-4 gap-4 pb-10">
        <div className="col-span-12 lg:col-span-4">
          {msg.thumb && (
            <img src={thumbnailUrl(msg.thumb)} className="roundex-xl" alt="" />
          )}
        </div>
        <div className="col-span-12 lg:col-span-8 max-w-[50rem]">
          <div className="pb-4">
            {ReactHtmlParser(
              localized(msg.content, locale) ||
                "Sorry, missing locale and default language message",
              true,
            )}
          </div>
          {msg.destinationURL && (
            <a
              className="underline underline-offset-2"
              href={msg.destinationURL}
            >
              {msg.destinationURL}
            </a>
          )}
        </div>
      </section>
    </>
  );
};
function AlertModal() {
  const socket = useContext(SocketContext);
  const locale = getLocale();

  useEffect(() => {
    const onAlert = (msg) => {
      // 0.x sends every alert to everyone; 2.0 only what an anonymous reader may see.
      if (msg.isPrivate) return;
      const type = (msg.alertType?.type || "default").toLowerCase();
      const id = msg.id || msg._id;
      // A change to the alert on screen updates it in place.
      if (id && toast.isActive(id)) {
        toast.update(id, {
          render: <ToastMsg msg={msg} locale={locale} />,
          type,
        });
        return;
      }
      toast.dismiss();

      toast(<ToastMsg msg={msg} locale={locale} />, {
        toastId: id,
        type,
        position: "top-center",
        autoClose: false,
        hideProgressBar: true,
        closeOnClick: false,
        pauseOnHover: false,
        draggable: false,
        progress: undefined,
        theme: "light",
      });
    };
    // Mzinga 2.0: the alert was deleted or is no longer visible.
    const onAlertDelete = ({ id }) => toast.dismiss(id);
    socket.on("alerts", onAlert);
    socket.on("alerts:delete", onAlertDelete);
    return () => {
      socket.off("alerts", onAlert);
      socket.off("alerts:delete", onAlertDelete);
    };
  }, [socket, locale]);

  return (
    <React.Fragment>
      <ToastContainer
        position="top-center"
        autoClose={5000}
        hideProgressBar={false}
        newestOnTop={false}
        closeOnClick={false}
        rtl={false}
        pauseOnFocusLoss={false}
        draggable={false}
        pauseOnHover={false}
        theme="light"
      />
    </React.Fragment>
  );
}

export default AlertModal;

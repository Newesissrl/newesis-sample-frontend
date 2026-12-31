// Alerts published in Mzinga appear on the open pages, without a reload.
import { io } from "./socket.io.js";

const script = document.querySelector("script[data-ws]");
const locale = document.documentElement.lang;
const TAGS =
  "A B BLOCKQUOTE BR CODE DIV EM H1 H2 H3 H4 H5 H6 I LI OL P SPAN STRONG U UL".split(
    " ",
  );
const TYPES = ["info", "success", "warning", "error"];

// Mzinga 2.0 sends texts in the language of the page, 0.x in every language.
const localized = (value) =>
  value && typeof value === "object"
    ? value[locale] || value.en || value.it
    : value;

const webAddress = (value) => {
  try {
    const url = new URL(value, location.href);
    return /^(https?|mailto|tel):$/.test(url.protocol) ? url.href : null;
  } catch {
    return null;
  }
};

/** Copies the text and the simple tags of a content: no scripts, no styles. */
const copy = (from, to) => {
  for (const node of from.childNodes) {
    if (node.nodeType === Node.TEXT_NODE) {
      to.append(node.data);
    } else if (node.nodeType === Node.ELEMENT_NODE) {
      if (/^(SCRIPT|STYLE|TEMPLATE|IFRAME|OBJECT)$/.test(node.tagName))
        continue;
      if (!TAGS.includes(node.tagName)) {
        copy(node, to);
        continue;
      }
      const element = document.createElement(node.tagName);
      const href =
        node.tagName === "A" && webAddress(node.getAttribute("href"));
      if (href) element.href = href;
      copy(node, element);
      to.append(element);
    }
  }
  return to;
};

const fill = (element, value) =>
  copy(new DOMParser().parseFromString(value || "", "text/html").body, element);

let shown = null;
const close = () => {
  shown?.box.remove();
  shown = null;
};

const show = (alert) => {
  // 0.x sends every alert to everyone; 2.0 only what a visitor may see.
  if (alert.isPrivate) return;
  const id = alert.id || alert._id;
  close();
  const type = (alert.alertType?.type || "").toLowerCase();
  const box = document.createElement("div");
  box.className = `alert ${TYPES.includes(type) ? type : ""}`.trim();
  box.setAttribute("role", type === "error" ? "alert" : "status");
  const title = fill(document.createElement("h2"), localized(alert.title));
  const button = document.createElement("button");
  button.type = "button";
  button.textContent = "×";
  button.setAttribute("aria-label", script.dataset.close);
  button.addEventListener("click", close);
  box.append(title, button);
  const picture = webAddress(
    alert.thumb?.sizes?.thumbnail?.url || alert.thumb?.url || "javascript:",
  );
  if (picture) {
    const image = document.createElement("img");
    image.src = picture;
    image.alt = "";
    box.append(image);
  }
  const words = fill(document.createElement("div"), localized(alert.content));
  words.className = "txt";
  const destination = alert.destinationURL && webAddress(alert.destinationURL);
  if (destination) {
    const line = document.createElement("p");
    const link = document.createElement("a");
    link.href = destination;
    link.textContent = alert.destinationURL;
    line.append(link);
    words.append(line);
  }
  box.append(words);
  document.body.append(box);
  shown = { id, box };
};

addEventListener("keydown", (event) => {
  if (event.key === "Escape") close();
});

const socket = io(script.dataset.ws, {
  transports: ["websocket"],
  auth: { locale },
});
// On every connection: the server doesn't remember the subscriptions.
socket.on("connect", () => {
  // The 0.x service doesn't know `subscribe` and sends everything.
  socket.timeout(5000).emit("subscribe", ["alerts"], () => {});
});
socket.on("alerts", show);
socket.on("alerts:delete", ({ id }) => {
  if (shown?.id === id) close();
});

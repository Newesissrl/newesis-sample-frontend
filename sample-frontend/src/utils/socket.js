import socketio from "socket.io-client";
import React from "react";
import { getEnvKey } from "./envUtils";
import { getLocale } from "./locale";
const wsBaseUrl = getEnvKey("REACT_APP_WS_BASE_URL", "ws://localhost:3100");

// Collections this site shows live. Mzinga 2.0 (`MZINGA_MODE=realtime`) sends a
// collection's changes only to sockets that subscribed to it; the 0.x WSS service
// sends everything to everyone and ignores the subscription.
export const REALTIME_COLLECTIONS = ["alerts"];

export const socket = socketio.connect(wsBaseUrl, {
  transports: ["websocket"],
  // Anonymous: no token. Mzinga 2.0 returns localized fields in this locale.
  auth: { locale: getLocale() },
});

// Subscribe on every (re)connection: a new server-side socket has no subscriptions.
socket.on("connect", () => {
  socket.timeout(5000).emit("subscribe", REALTIME_COLLECTIONS, (err, ack) => {
    // No answer from the 0.x WSS service, which doesn't know `subscribe`.
    if (err) return;
    if (ack?.refused?.length) {
      console.warn("Real-time subscription refused", ack.refused);
    }
  });
});

export const SocketContext = React.createContext();

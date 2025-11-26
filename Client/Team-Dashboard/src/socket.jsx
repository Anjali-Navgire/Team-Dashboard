import { io } from "socket.io-client";

let socket = null;

function safeSnippet(token) {
  if (!token) return null;
  try { return token.slice(0, 12) + "..."; } catch { return null; }
}

export function createSocket(token) {
  if (socket) {
    try { socket.disconnect(); } catch (e) {}
    socket = null;
  }
  console.log("[socket] createSocket token:", safeSnippet(token));
  socket = io("https://team-dashboard1.onrender.com", {
    transports: ["websocket"],
    auth: { token },
    autoConnect: true,
  });

  socket.on("connect", () => {
    console.log("[socket] connected:", socket.id, "token:", safeSnippet(token));
  });
  socket.on("connect_error", (err) => {
    console.error("[socket] connect_error:", err && err.message ? err.message : err);
  });

  return socket;
}

export function getSocket() {
  return socket;
}

export function connectWS() {
    return io('https://team-dashboard1.onrender.com')

}

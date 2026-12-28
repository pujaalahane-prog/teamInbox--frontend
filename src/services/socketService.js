import { io } from "socket.io-client";

const SOCKET_URL = "http://localhost:5001";

let socket = null;

export const socketService = {
  connect: () => {
    const token = localStorage.getItem("gpgs_token");

    if (!token) {
      console.error("Socket connection failed: JWT token missing.");
      return null;
    }

    if (socket?.connected) {
      return socket;
    }

    if (socket) {
      socket.auth = { token };
      socket.connect();
      return socket;
    }

    socket = io(SOCKET_URL, {
      autoConnect: false,
      auth: {
        token,
      },
      transports: ["websocket", "polling"],
      reconnection: true,
      reconnectionAttempts: 10,
      reconnectionDelay: 1000,
    });

    socket.on("connect", () => {
      console.log("Socket.IO Connected:", socket.id);
    });

    socket.on("disconnect", (reason) => {
      console.log("Socket.IO Disconnected:", reason);
    });

    socket.on("connect_error", (error) => {
      console.error("Socket.IO Connection Error:", error.message);
    });

    socket.connect();

    return socket;
  },

  getSocket: () => socket,

  disconnect: () => {
    if (socket) {
      socket.disconnect();
      socket = null;
    }
  },
};

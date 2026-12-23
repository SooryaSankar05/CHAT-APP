import { Server } from "socket.io";
import http from "http";
import express from "express";
import jwt from "jsonwebtoken";

const app = express();
const server = http.createServer(app);
const io = new Server(server);

// shortcut: in-process state, one server only; use the socket.io redis adapter if scaled out
const onlineCounts = new Map(); // userId -> number of open sockets (tabs)

const emitOnlineUsers = () => io.emit("getOnlineUsers", [...onlineCounts.keys()]);

// Trust only the login cookie, never an id the client sends
io.use((socket, next) => {
  const token = socket.handshake.headers.cookie?.match(/(?:^|;\s*)jwt=([^;]+)/)?.[1];
  try {
    socket.userId = jwt.verify(token, process.env.JWT_SECRET).userId;
    next();
  } catch {
    next(new Error("Unauthorized"));
  }
});

io.on("connection", (socket) => {
  const { userId } = socket;
  socket.join(userId); // one room per user, so every open tab gets messages
  onlineCounts.set(userId, (onlineCounts.get(userId) || 0) + 1);
  emitOnlineUsers();

  socket.on("disconnect", () => {
    const left = onlineCounts.get(userId) - 1;
    if (left > 0) onlineCounts.set(userId, left);
    else onlineCounts.delete(userId);
    emitOnlineUsers();
  });
});

export { io, app, server };

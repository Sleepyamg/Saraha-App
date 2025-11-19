import express from "express";
import startApp from "./src/bootstrap.js";
import dotenv from "dotenv";
import http from "http";
import { Server } from "socket.io";
import { socketAuth } from "./src/utils/socketAuth.js";

dotenv.config();

const app = express();
const server = http.createServer(app);

export const io = new Server(server, {
  cors: { origin: "*" },
});

startApp(app);

//  Socket.IO connection handling
export const onlineUsers = {};
io.use(socketAuth); // JWT authentication

io.on("connection", (socket) => {
  console.log("User connected:", socket.userId);

  // join room باسم userId
  socket.join(socket.userId);

  // سجل المستخدم كـ online
  onlineUsers[socket.userId] = socket.id;

  console.log("Online users:", Object.keys(onlineUsers));

  // عند disconnect
  socket.on("disconnect", () => {
    console.log("User disconnected:", socket.userId);
    delete onlineUsers[socket.userId]; // remove from online users
    console.log("Online users after disconnect:", Object.keys(onlineUsers));
  });
});

// start server
const port = process.env.PORT || 5000;
server.listen(port, () => console.log("Server running on port " + port));

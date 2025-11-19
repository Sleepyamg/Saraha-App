import jwt from "jsonwebtoken";

export const socketAuth = (socket, next) => {
  try {
    const token = socket.handshake.auth.token; // token sent from client
    if (!token) throw new Error("No token provided");

    const payload = jwt.verify(token, process.env.JWT_SECRET); // decode JWT
    socket.userId = payload._id; // attach userId to the socket
    next();
  } catch (err) {
    next(new Error("Authentication error"));
  }
};

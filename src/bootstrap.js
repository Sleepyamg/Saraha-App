import morgan from "morgan";
import connectDB from "./DB/connection.js";
import authrouter from "./modules/authModule/auth.controller.js";
import messagerouter from "./modules/messageModule/message.controller.js";
import userrouter from "./modules/userModule/user.controller.js";
import cors from "cors";
import helmet from "helmet";
import rateLimit from "express-rate-limit";
import express from "express";
const startApp = (app) => {
  app.use(cors());
  app.use(morgan("short"));
  app.use(express.json());
  app.use(helmet());
  app.use(rateLimit({ windowMs: 60 * 1000, max: 3 }));
  connectDB();
  app.use("/uploads", express.static(`./uploads`));
  app.use("/auth", authrouter);
  app.use("/user", userrouter);
  app.use("/message", messagerouter);
  app.use((err, req, res, next) => {
    res.status(err.cause || 500).json({
      errMsg: err.message,
      status: err.cause || 500,
      stack: err.stack,
    });
  });
};
export default startApp;

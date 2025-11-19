import userModel from "../../DB/user.model.js";
import { successRes } from "../../utils/success.res.js";
import messageModel from "../../DB/message.model.js";
import { io, onlineUsers } from "../../../index.js"; // import socket instance
export const sendMessage = async (req, res, next) => {
  // منغير الصور
  const { to, body } = req.body;

  const receiver = await userModel.findById(to);
  if (!receiver) {
    throw new Error(" receiver not found ", { cause: 400 });
  }
  const image = [];

  const message = await messageModel.create({ to, body });
  if (onlineUsers[to]) {
    io.to(to).emit("newMessage", message);
  }
  return successRes({ res, status: 201, data: message });
};
export const getMessages = async (req, res, next) => {
  const userId = req.user.userId;
  const messages = await messageModel.findOne({ to: userId }).select("-from");
  return successRes({ res, data: messages });
};

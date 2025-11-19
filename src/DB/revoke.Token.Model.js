import Joi from "joi";
import { Schema, model, Types } from "mongoose";
import userModel from "./user.model.js";

const revokeTokenSchema = new Schema(
  {
    jti: {
      type: String,
      required: true,
      unique: true,
    },
    expiresIn: {
      type: Date,
      required: true,
    },
    userId: {
      type: Types.ObjectId,
      ref: "user",
      required: true,
    },
  },
  { timestamps: true }
);

export const revokeTokenModel = model("revokeToken", revokeTokenSchema);

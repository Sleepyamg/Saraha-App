import Joi from "joi";
import { Schema, model, Types } from "mongoose";
const messageSchema = new Schema(
  {
    body: {
      type: String,
      required: function () {
        // لو مبعتش صور يبقي لازم text
        if (this.images.length() > 0) {
          return false;
        }
        return true;
      },
    },
    images: [], // مش مظبط السكيما
    from: { type: Types.ObjectId, ref: "users" },
    to: { type: Types.ObjectId, ref: "users", required: true },
  },
  { timestamps: true }
);
export const messageModel = model("messages", messageSchema);
export default messageModel;

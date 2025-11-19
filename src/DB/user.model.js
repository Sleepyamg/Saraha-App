import { Schema, model, Types } from "mongoose";
import { decryption, encryption } from "../utils/crypto.js";
import { hash } from "../utils/bcrypt.js";

export const Roles = { admin: "admin", user: "user" };
Object.freeze(Roles);
export const Status = { active: "active", banned: "banned" };
Object.freeze(Status);

export const Gender = { male: "male", female: "female" };
Object.freeze(Gender);

export const Providers = { system: "system", google: "google" };
Object.freeze(Providers);

const schema = new Schema(
  {
    name: { type: String, required: true, max: 30, min: 3 },
    email: { type: String, required: true, unique: true },
    password: {
      type: String,
      required: function () {
        return this.provider == Providers.system ? true : false;
      },
      min: 4,
      max: 20,
      set(value) {
        return hash(value);
      },
    },
    phone: {
      type: String,
      required: function () {
        return this.provider == Providers.system ? true : false;
      },
      unique: true,
      get(value) {
        if (value) {
          return decryption(value);
        } else {
          return value;
        }
      },
      set(value) {
        if (value) {
          return encryption(value);
        } else {
          return value;
        }
      },
    },
    age: { type: Number },
    role: {
      type: String,
      default: Roles.user, // Corrected to default
      enum: Object.values(Roles),
    },
    gender: {
      type: String,
      default: Gender.male, // Corrected to default
      enum: Object.values(Gender),
    },
    confirmed: {
      type: Boolean,
      default: false,
    },
    otp: {
      otpp: String,
      expiresIn: Date,
    },
    newEmailOtp: { otp: String, expiresIn: Date },
    passotp: { otp: String, expiresIn: Date },
    newEmail: String,
    CredentialsChangedAt: {
      type: Date,
    }, //for banned
    accstatus: {
      type: String,
      default: Status.active,
      enum: Object.values(Status),
      attempts: Number,
      expiresIn: Date,
    }, // for delete
    isActive: {
      type: Boolean,
      defualt: true,
    },
    deletedBy: {
      type: Types.ObjectId,
      ref: "user",
    },
    provider: {
      type: String,
      enum: Object.values(Providers),
      default: Providers.system,
    },
    profileImage: { public_id: String, secure_url: String },
  },
  {
    timestamps: true,
    toJSON: { getters: true, virtuals: true },
    toObject: { getters: true, virtuals: true },
    virtuals: {
      userData: {
        get() {
          return `hello user ${this.name} your age is ${this.age}`;
        },
      },
    },
  }
);
schema.virtual("messages", {
  localField: "_id",
  foreignField: "to",
  ref: "messages",
});
const userModel = model("users", schema);
export default userModel;

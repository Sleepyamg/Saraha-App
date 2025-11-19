import jwt from "jsonwebtoken";
import { findById } from "../../DB/DBServices.js";
import userModel from "../../DB/user.model.js";
import { successRes } from "../../utils/success.res.js";
import CryptoJS from "crypto-js";
import { decryption } from "../../utils/crypto.js";
import fs from "fs";
import path from "path";
import { cloudConfig } from "../../utils/multer/cloudinary.js";
export const getUserProfile = async (req, res, next) => {
  const id = req.params.id;
  const user = await userModel.findById(id);
  successRes({ res, data: user, status: 202 });
};
export const shareProfile = async (req, res, next) => {
  const user = req.user;
  const link = `${req.protocol}://${req.host}/users/user-profile/${user._id}`;
  successRes({ res, data: link });
};

export const userProfile = async (req, res, next) => {
  const id = req.params.id;
  const user = await findById(userModel, id).select(
    "email name phone gender age profileImage"
  );
  user.profileImage = `${req.protocol}://${req.host}/${user.profileImage}`;
  successRes({ res, data: user });
};

export const updateUser = async (req, res, next) => {
  const { name, phone } = req.body;
  const user = req.user;
  await userModel.updateOne({ _id: user._id }, { name, phone });
  successRes({ res });
};

export const uploadImage = async (req, res, next) => {
  const user = req.user;
  const file = req.file;
  const { secure_url, public_id } = await cloudConfig().uploader.upload(
    file.path,
    { folder: `${process.env.APP_NAME}/users/${user.name}_${user._id}/profile` }
  );
  if (user.profileImage?.public_id) {
    await cloudConfig().uploader.destroy(user.profileImage.public_id);
  }
  user.profileImage = { secure_url, public_id };
  await user.save();
  successRes({ res, data: result });
};

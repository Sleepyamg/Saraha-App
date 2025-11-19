import { create, findById, findOne } from "../../DB/DBServices.js";
import { customAlphabet, nanoid } from "nanoid";
import userModel, { Providers, Roles, Status } from "../../DB/user.model.js";
import jwt from "jsonwebtoken";
import { successRes } from "../../utils/success.res.js";
import { decodeToken, types } from "../../middleware/auth.middleware.js";
import CryptoJS from "crypto-js";
import { encryption } from "../../utils/crypto.js";
import { compare } from "../../utils/bcrypt.js";
import { generateVerificationEmail } from "../../utils/sendEmail/generateHTML.js";
import { sendEmail } from "../../utils/sendEmail/sendEmail.js";
import { hash } from "../../utils/bcrypt.js";
import { emailEmitter } from "../../utils/sendEmail/emailEvents.js";
import { loginSchema } from "./auth.validation.js";
import { OAuth2Client, UserRefreshClient } from "google-auth-library";
import { revokeTokenModel } from "../../DB/revoke.Token.Model.js";
import fs from "fs";
import path from "path";
const client = new OAuth2Client();

export const signUp = async (req, res, next) => {
  const { name, email, password, age, role, gender, phone } = req.body;
  const isExist = await findOne(userModel, { email });
  if (isExist) {
    throw new Error("email already taken", { cause: 400 });
  }
  const generateOtp = customAlphabet("ABCDEFGHZ0123456789", 6);
  const otp = generateOtp();
  const user = await create(userModel, {
    name,
    email,
    password,
    phone,
    age,
    role,
    gender,
    otp: {
      otp: hash(otp),
      expiresIn: Date.now() + 2 * 60 * 1000,
    },
  });
  emailEmitter.emit("confirmEmail", {
    email: user.email,
    otp,
    userName: user.name,
  });
  successRes({ res, data: user, status: 201 });
};

export const login = async (req, res, next) => {
  const { email, password } = req.body;
  const result = loginSchema.body.validate(req.body, { abortEarly: false });
  if (result.error) {
    return next(new Error(result.error, { cause: 400 }));
  }
  const user = await findOne(userModel, { email });

  if (!user) {
    throw new Error("email not found ", { cause: 400 });
  }
  if (!user.confirmed) {
    throw new Error("email not confirmed");
  }
  if (user.provider == Providers.google) {
    throw new Error("use google signin");
  }
  if (!user.isActive) {
    throw new Error("account is deleted", { cause: 404 });
  }
  if (user.accstatus == Status.banned) {
    if (user.accstatus.expiresIn > Date.now()) {
      const remainingMs = user.accstatus.expiresIn - Date.now();
      const remainingSec = Math.ceil(remainingMs / 1000);
      throw new Error(`You are banned. Return after ${remainingSec} seconds`);
    } else {
      user.accstatus = Status.active;
      user.accstatus.attempts = 0;
      await user.save();
    }
  }
  const matchPass = compare(password, user.password);
  if (!matchPass) {
    throw new Error("email or password  not correct ", { cause: 400 });
  }
  let accessSignature = "";
  let refreshSignature = "";
  switch (user.role) {
    case Roles.admin:
      accessSignature = process.env.admin_ACCESS_Signature;
      refreshSignature = process.env.admin_REFRESH_Signature;
      break;
    case Roles.user:
      accessSignature = process.env.user_ACCESS_Signature;
      refreshSignature = process.env.user_REFRESH_Signature;
      break;
  }
  const payload = {
    _id: user._id,
    email: user.email,
  };
  const jwtid = nanoid();
  const accessToken = jwt.sign(payload, accessSignature, {
    expiresIn: "20s",
    jwtid,
  });

  const refreshToken = jwt.sign(payload, refreshSignature, {
    expiresIn: "7d",
    jwtid,
  });

  successRes({ res, data: { accessToken, refreshToken }, status: 202 });
};

export const refreshToken = async (req, res, next) => {
  const { authorization } = req.headers;

  const { user, decoded } = await decodeToken(
    types.refresh,
    authorization,
    next
  );
  let accessSignature = "";
  switch (user.role) {
    case Roles.admin:
      accessSignature = process.env.admin_ACCESS_Signature;
      break;
    case Roles.user:
      accessSignature = process.env.user_ACCESS_Signature;
      break;
  }

  const payload = {
    _id: user._id,
    email: user.email,
  };

  const accessToken = jwt.sign(payload, accessSignature, {
    expiresIn: "2s",
    jwtid: decoded.jti,
  });

  successRes({ res, data: { accessToken }, status: 202 });
};

export const confirmEmail = async (req, res, next) => {
  const { email, otp } = req.body;

  const user = await findOne(userModel, { email });
  if (!user) {
    throw new Error("email not found", { cause: 400 });
  }
  if (user.otp.expiresIn <= Date.now()) {
    throw new Error("otp expired send again", { cause: 400 });
  }
  const compareOtp = compare(otp, user.otp);
  if (!compareOtp) {
    if (user.accstatus.attempts >= 5) {
      user.accstatus = Status.banned;
      user.accstatus.expiresIn = Date.now() + 5 * 60 * 1000;
      await user.save();
      throw new Error("you enterd to many times you are banned", {
        cause: 400,
      });
    }
    user.accstatus.attempts += 1;
    await user.save();
    throw new Error("wrong otp", { cause: 400 });
  }

  user.confirmed = true;
  await user.save();
  successRes({
    res,
    message: "Email confirmed successfully",
    data: { email, confirmed: true },
  });
};

export const resendCode = async (req, res, next) => {
  const { email } = req.body;

  const user = await findOne(userModel, { email });
  if (!user) {
    throw new Error("email not found", { cause: 400 });
  }
  const generateOtp = customAlphabet("ABCDEFGHZ0123456789", 6);
  const otp = generateOtp();
  user.otp.otpp = hash(otp);
  user.otp.expiresIn = Date.now() + 2 * 60 * 1000;
  await user.save();
  emailEmitter.emit("confirmEmail", {
    email: user.email,
    otp,
    userName: user.name,
  });
  successRes({ res, data: user, status: 201 });
};

export const forgetPassword = async (req, res, next) => {
  const { email } = req.body;
  const user = await findOne(userModel, { email });
  if (!user) {
    throw new Error("email not found ", { cause: 400 });
  }
  const generateOtp = customAlphabet("ABCDEFGHZ0123456789", 6);
  const otp = generateOtp();
  user.passotp = hash(otp);
  await user.save();
  emailEmitter.emit("sendPasswordOTP", {
    email: user.email,
    otp,
    userName: user.name,
  });
  successRes({ res, status: 201 });
};

export const changePassword = async (req, res, next) => {
  const { email, otp, newPassword } = req.body;
  const user = await findOne(userModel, { email });
  if (!user) {
    throw new Error("email not found ", { cause: 400 });
  }
  const compareOtp = compare(otp, user.passotp);
  if (!compareOtp) {
    throw new Error("wrong otp", { cause: 400 });
  }
  await userModel.updateOne(
    { _id: user._id },
    {
      password: newPassword,
      CredentialsChangedAt: Date.now(),
      $unset: { passotp: "" },
    }
  );
  successRes({ res, status: 201 });
};

export const socialLogin = async (req, res, next) => {
  const { Token } = req.body;
  const ticket = await client.verifyIdToken({
    idToken: Token,
    audience: process.env.clintID,
  });
  const { email, name } = ticket.getPayload();
  let user = await findOne(userModel, { email: email });
  if (user?.provider == Providers.system) {
    throw new Error("use system login", { cause: 409 });
  }
  if (!user) {
    user = await userModel.create({
      email,
      name,
      confirmed: true,
      provider: Providers.google,
    });
  }

  const data = {
    _id: user._id,
    email: user.email,
  };
  const accessToken = jwt.sign(data, process.env.user_ACCESS_Signature, {
    expiresIn: "20s",
  });

  const refreshToken = jwt.sign(data, process.env.user_REFRESH_Signature, {
    expiresIn: "7d",
  });
  successRes({ res, data: { accessToken, refreshToken }, status: 202 });
};

export const updateEmail = async (req, res, next) => {
  const { newEmail } = req.body;
  const user = req.user;
  if (newEmail == user.email) {
    throw new Error("email already used try another");
  }
  const isExist = await userModel.findOne({ email: newEmail });
  if (isExist) {
    throw new Error("email already used try another");
  }

  // Old Email Otp
  const oldEmailOtp = generateOtp();
  user.otp.otpp = hash(oldEmailOtp);
  user.otp.expiresIn = Date.now() + 2 * 60 * 1000;
  emailEmitter.emit("sendEmail", {
    name: user.name,
    email: user.email,
    otp: oldEmailOtp,
  });

  // New Email Otp
  const newEmailOtp = generateOtp();
  user.newEmailOtp.otp = hash(newEmailOtp);
  user.newEmailOtp.otp = Date.now() + 2 * 60 * 1000;
  emailEmitter.emit("sendEmail", {
    name: user.name,
    email: newEmail,
    otp: newEmailOtp,
  });
  user.confirmed = fasle;

  user.newEmail = newEmail;

  await user.save;

  successRes({ res });
};

export const confirmChangeEmail = async (req, res, next) => {
  const { oldEmailOtp, newEmailOtp, oldEmail } = req.body;
  const user = await userModel.findOne({ oldEmail });
  if (!user) {
    throw new Error("email not found");
  }
  if (
    user.otp.expiresIn <= Date.now() ||
    user.newEmailOtp.expiresIn <= Date.now()
  ) {
    throw new Error("otp expired send again", { cause: 400 });
  }
  const compareOldOtp = compare(oldEmailOtp, user.otp.otpp);
  const compareNewOtp = compare(newEmailOtp, user.newEmailOtp.otp);
  if (!compareOldOtp && compareNewOtp) {
    if (user.accstatus.attempts >= 5) {
      user.accstatus = Status.banned;
      user.accstatus.expiresIn = Date.now() + 5 * 60 * 1000;
      await user.save();
      throw new Error("you enterd to many times you are banned", {
        cause: 400,
      });
    }
    user.accstatus.attempts += 1;
    await user.save();
    throw new Error("wrong otp", { cause: 400 });
  }
  user.email = user.newEmail;
  user.confirmed = true;
  user.otp = undefined;
  user.newEmail = undefined;
  user.newEmailOtp = undefined;
  user.CredentialsChangedAt = Date.now();
  await user.save();
  successRes({
    res,
    message: "Email changed successfully",
    data: { email, confirmed: true },
  });
};

export const resendUpdateCode = async (req, res, next) => {
  const { email } = req.body;

  const user = await findOne(userModel, { email });
  if (!user) {
    throw new Error("email not found", { cause: 400 });
  }
  // Old Email Otp
  const oldEmailOtp = generateOtp();
  user.otp.otpp = hash(oldEmailOtp);
  user.otp.expiresIn = Date.now() + 2 * 60 * 1000;
  emailEmitter.emit("sendEmail", {
    name: user.name,
    email: user.email,
    otp: oldEmailOtp,
  });

  // New Email Otp
  const newEmailOtp = generateOtp();
  user.newEmailOtp.otp = hash(newEmailOtp);
  user.newEmailOtp.otp = Date.now() + 2 * 60 * 1000;
  emailEmitter.emit("sendEmail", {
    name: user.name,
    email: user.newEmail,
    otp: newEmailOtp,
  });
  await user.save();
  successRes({ res, status: 201 });
};

export const softDelete = async (req, res, next) => {
  const id = req.params.id;
  const loggedUser = req.user;
  const user = await userModel.findById(id);
  if (!user) {
    throw new Error("user not found ");
  }
  if (
    user._id.toString() != loggedUser._id.toString() &&
    loggedUser.role != Roles.admin
  ) {
    throw new Error("You dont have permison to delete this account ");
  }
  user.isActive = false;
  user.deletedBy = loggedUser._id;
  await user.save();
  successRes({ res });
};

export const restoreAccount = async (req, res, next) => {
  const id = req.params.id;
  const loggedUser = req.user;
  const user = await userModel.findById(id);
  if (!user) {
    throw new Error("User not found ");
  }
  if (user.isActive) {
    throw new Error("this account not deleted ", { cause: 409 });
  }
  if (
    !(
      loggedUser == Roles.admin ||
      (user._id.toString() == id && deletedBy.toString() == user._id.toString())
    )
  ) {
    throw new Error("you are not allowed to restore this account", {
      cause: 401,
    });
  }
  user.isActive = true;
  user.deletedBy = undefined;
  await user.save();
  successRes({ res });
};

export const hardDelete = async (req, res, next) => {
  const id = req.params.id;
  const user = await userModel.findById(id);
  if (user.role == Roles.admin) {
    throw new Error("admin account can not be deleted", { cause: 409 });
  }
  const folderpath = user.profileImage.split("/");
  folderpath.pop();
  const folder = path.join("/");
  fs.rmSync(path.resolve(`${folder}`), { recursive: true });
  await user.deleteOne();
  successRes({ res });
};

export const updatePassword = async (req, res, next) => {
  const user = req.user;
  const { newPassword, oldPassword } = req.body;
  if (!compare(oldPassword, user.password)) {
    throw new Error("wrong password", { cause: 400 });
  }
  if (compare(newPassword, user.password)) {
    throw new Error("enter unused password", { cause: 400 });
  }
  user.password = newPassword;
  user.CredentialsChangedAt = Date.now();
  await user.save();
  successRes({ res });
};

export const logout = async (req, res, next) => {
  const tokenData = req.decoded;
  const user = req.user;
  await revokeTokenModel.create({
    userId: user._id,
    jti: tokenData.jti,
    expiresIn: tokenData.iat + 7 * 24 * 60 * 60,
  });
  successRes({ res });
};

export const logoutFromAllDevices = async (req, res, next) => {
  user = req.user;
  user.CredentialsChangedAt = Date.now();
  await user.save();
  successRes({ res });
};

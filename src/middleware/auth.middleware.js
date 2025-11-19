import jwt from "jsonwebtoken";
import userModel, { Roles } from "../DB/user.model.js";
import { findById } from "../DB/DBServices.js";
import { revokeTokenModel } from "../DB/revoke.Token.Model.js";
export const types = { access: "access", refresh: "refresh" };
Object.freeze(types);

export const decodeToken = async (tokenType = types.access, authorization) => {
  if (!authorization) {
    throw new Error("please send token", { cause: 400 });
  }

  const [bearer, token] = authorization.split(" ");
  if (!bearer || !token) {
    throw new Error("invalid token", { cause: 400 });
  }
  let accessSignature = "";
  let refreshSignature = "";

  // Assign the signature based on the token type
  switch (bearer) {
    case Roles.admin:
      accessSignature = process.env.admin_ACCESS_Signature;
      refreshSignature = process.env.admin_REFRESH_Signature;
      break;
    case Roles.user:
      accessSignature = process.env.user_ACCESS_Signature;
      refreshSignature = process.env.user_REFRESH_Signature;
      break;
  }
  const signature =
    tokenType == types.access ? accessSignature : refreshSignature;
  try {
    // Verify the token
    const payload = jwt.verify(token, signature);
    // Find the user from the database based on the payload
    const user = await findById(userModel, payload._id);

    if (!user) {
      throw new Error("User not found");
    }
    if (await revokeTokenModel.findOne({ jti: payload.jti })) {
      throw new Error("Token is revoked");
    }
    if (!user.confirmed) {
      throw new Error("email not confirmed");
    }
    if (user.CredentialsChangedAt?.getTime() >= payload.iat * 1000) {
      throw new Error("please login again", { cause: 400 });
    }
    return { user, decoded: payload }; // Return the user if found
  } catch (error) {
    throw new Error("Invalid or expired token" + error.message); // Catch errors from jwt verification
  }
};

export const auth = (activation = true) => {
  return async (req, res, next) => {
    const { authorization } = req.headers;
    if (!authorization) {
      return res
        .status(401)
        .json({ message: "No token provided or malformed token" });
    }
    const { user, decoded } = await decodeToken(authorization);
    if (activation) {
      if (!user.isActive) {
        throw new Error("This account is deleted ", { cause: 404 });
      }
    }
    req.user = user;

    req.decoded = decoded;
    next();
  };
};

export const allowTo = (...roles) => {
  return async (req, res, next) => {
    if (roles.includes(user.role)) {
      throw new Error("you are not authorized to access this point");
    }
    next();
  };
};

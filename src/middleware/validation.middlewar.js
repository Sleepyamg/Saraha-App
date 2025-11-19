const data = ["body", "params", "query"];
import joi from "joi";
import { Gender, Roles } from "../DB/user.model.js";
import { isValidObjectId } from "mongoose";
export const Validation = (schema) => {
  return (req, res, next) => {
    const data = {
      ...req.body,
      ...req.params,
      ...req.query,
    };
    const validationErrors = [];
    const result = schema?.validate(data, { abortEarly: false });
    if (result?.error) {
      validationErrors.push(result.error);
    }
    if (validationErrors.length > 0) {
      return next(new Error(validationErrors, { cause: 400 }));
    } else {
      next();
    }
  };
};

export const generalValidation = {
  name: joi.string().min(3).max(15),
  email: joi.string().email(),
  password: joi.string().min(5).max(15),
  confirmpassword: joi.string().valid(joi.ref("password")),
  phone: joi.string().length(11),
  gender: joi.string().valid(Gender.male, Gender.female),
  role: joi.string().valid(Roles.admin, Roles.user),
  age: joi.number().min(18).max(60),
  id: joi.string().custom((val, hel) => {
    if (isValidObjectId(val)) {
      return true;
    } else {
      return hel.message("in-valid objectId");
    }
  }),file:joi
      .object({
        fieldname: joi.string().valid("image").required(),
        originalname: joi.string().required(),
        encoding: joi.string().required(),
        mimetype: joi.string().valid("image/jpeg").required(),
        destination: joi.string().required(),
        filename: joi.string().required(),
        path: joi.string().required(),
        size: joi
          .number()
          .max(1024 * 1024 * 50)
          .required(),
      })
};

import joi from "joi";
import { Gender, Roles } from "../../DB/user.model.js";
import { generalValidation } from "../../middleware/validation.middlewar.js";

export const loginSchema = {
  body: joi.object({
    email: generalValidation.email.required(),
    password: generalValidation.password.required(),
  }),
};

export const confirmEmailSchema = joi.object({
  email: generalValidation.email.required(),
  otp: joi.number().required(),
  id: joi.string().required(),
});

export const signUpSchema = joi.object({
  name: generalValidation.name.required(),
  email: generalValidation.email.required(),
  password: generalValidation.password.required(),
  confirmpassword: generalValidation.confirmpassword.required(),
  phone: generalValidation.phone.required(),
  gender: generalValidation.gender,
  role: generalValidation.role,
  age: generalValidation.age,
});

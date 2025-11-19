import joi from "joi";
import { generalValidation } from "../../middleware/validation.middlewar.js";

export const getUserProfileSchema = {
  params: joi.object({
    id: generalValidation.id,
  }),
};

export const uploadImageSchema = {
  file: generalValidation.file.required(),
};

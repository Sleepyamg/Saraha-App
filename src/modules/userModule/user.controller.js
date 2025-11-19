import { Router } from "express";
import * as userService from "./user.services.js";
import { auth, allowTo } from "../../middleware/auth.middleware.js";
import { Roles } from "../../DB/user.model.js";
import { Validation } from "../../middleware/validation.middlewar.js";
import { getUserProfileSchema, uploadImageSchema } from "./user.validation.js";
import { uploadFile } from "../../utils/multer/multer.js";
import { cloudUploadFile } from "../../utils/multer/multer.cloud.js";
const router = Router();
router.get(
  "/:id",
  Validation(getUserProfileSchema),
  userService.getUserProfile
);
router.get("/share-profile", auth(), userService.shareProfile);
router.get("/user-profile/:id", userService.userProfile);
router.patch("/update", auth(), userService.updateUser);
router.patch(
  "/upload-image",
  auth(),
  cloudUploadFile().single("image"),
  Validation(uploadImageSchema),
  userService.uploadImage
);
export default router;

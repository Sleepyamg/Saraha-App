import { Router } from "express";
import * as authServices from "./auth.services.js";
import { Validation } from "../../middleware/validation.middlewar.js";
import {
  loginSchema,
  confirmEmailSchema,
  signUpSchema,
} from "./auth.validation.js";
import { allowTo, auth } from "../../middleware/auth.middleware.js";
import { Roles } from "../../DB/user.model.js";
const router = Router();
router.post("/signup", Validation(signUpSchema), authServices.signUp);
router.post("/login", Validation(loginSchema), authServices.login);
router.patch("/refresh_token", authServices.refreshToken);
router.patch(
  "/confirm_email",
  Validation(confirmEmailSchema),
  authServices.confirmEmail
);
router.patch("/forget_password", authServices.forgetPassword);
router.patch("/change_Password", authServices.changePassword);
router.patch("/resend_Otp", authServices.resendCode);
router.post("/social-login", authServices.socialLogin);
router.patch("update-email", auth(), authServices.updateEmail);
router.patch("confirm-change-email", authServices.confirmChangeEmail);
router.patch("/resend-change-email-otp", authServices.resendUpdateCode);
router.delete("/soft-Delete/:id", auth(), authServices.softDelete);
router.patch("restore/:id", auth(false), authServices.restoreAccount);
router.delete(
  "/hard-delete/:id",
  auth(false),
  allowTo(Roles.admin),
  authServices.hardDelete
);
router.patch("/update-password", auth(), authServices.updatePassword);
router.post("/logout", auth(), authServices.logout);
router.post(
  "/logout-from-all-devices",
  auth(),
  authServices.logoutFromAllDevices
);

export default router;

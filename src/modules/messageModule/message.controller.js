import { Router } from "express";
import { cloudUploadFile } from "../../utils/multer/multer.cloud.js";
import * as messageServices from "./message.services.js";
import { auth } from "../../middleware/auth.middleware.js";
const router = Router();
router.post("/send-message", messageServices.sendMessage);
router.get("/send-message", auth(), messageServices.getMessages);
export default router;

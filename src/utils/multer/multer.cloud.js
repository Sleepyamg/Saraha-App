import multer from "multer";
import fs from "fs";
import path from "path";
export const cloudUploadFile = () => {
  const storage = multer.diskStorage({});
  const fileFilter = (req, file, callback) => {
    if (file.mimetype == "image/jpeg") {
      return callback(null, true);
    }
    return callback(new Error("invalid file type", { cause: 404 }));
  };
  return multer({
    storage,
    fileFilter,
    limits: 1024 * 1024 * 2, //limit 2 mb
  });
};

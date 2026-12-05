import multer from "multer";
import path from "path";
import AppError from "./AppError.js";

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, "uploads/reports"); 
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + "-" + Math.round(Math.random() * 1e9);
    cb(null, `${file.fieldname}-${uniqueSuffix}.pdf`);
  },
});

export const uploadPDF = multer({
  storage,
  fileFilter: (req, file, cb) => {
    if (file.mimetype !== "application/pdf") {
      return cb(
        new AppError(
          "INVALID_FILE",
          "Seuls les fichiers PDF sont autorisés",
          400
        )
      );
    }
    cb(null, true);
  },
});

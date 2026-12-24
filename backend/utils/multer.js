import fs from "fs";
import multer from "multer";
import AppError from "./AppError.js";

const DOSSIER = "uploads/reports";
const TAILLE_MAX = 5 * 1024 * 1024; // 5 Mo

fs.mkdirSync(DOSSIER, { recursive: true });

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, DOSSIER);
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + "-" + Math.round(Math.random() * 1e9);
    cb(null, `${file.fieldname}-${uniqueSuffix}.pdf`);
  },
});

export const uploadPDF = multer({
  storage,
  limits: { fileSize: TAILLE_MAX, files: 1 },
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

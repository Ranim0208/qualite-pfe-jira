// middlewares/errorHandler.js
import AppError from "../utils/AppError.js";

export default function errorHandler(err, req, res, next) {
  console.error("ERROR:", err);

  if (err instanceof AppError) {
    return res.status(err.statusCode).json({
      status: err.statusCode,
      code: err.code,
      message: err.message,
      details: err.details || [],
    });
  }
    if (err.code === "LIMIT_FILE_SIZE") {
    return res.status(413).json({
      status: 413,
      code: "FILE_TOO_LARGE",
      message: "Le fichier dépasse la taille maximale de 5 Mo",
      details: [],
    });
  }

  if (err.name === "CastError") {
    return res.status(400).json({
      status: 400,
      code: "INVALID_ID",
      message: "ID invalide",
      details: [{ field: err.path, value: err.value }],
    });
  }

  if (err.name === "ValidationError") {
    const details = Object.values(err.errors).map((e) => ({
      field: e.path,
      message: e.message,
    }));
    return res.status(400).json({
      status: 400,
      code: "VALIDATION_ERROR",
      message: "Erreur de validation",
      details,
    });
  }

  return res.status(500).json({
    status: 500,
    code: "INTERNAL_SERVER_ERROR",
    message: "Une erreur interne est survenue",
    details: [],
  });
}

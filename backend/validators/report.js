import Joi from "joi";
import AppError from "../utils/AppError.js";

const reportSchema = Joi.object({
  title: Joi.string().required(),
  notes: Joi.string().allow(""),
  type: Joi.string().valid("UPLOAD", "SPRINT", "GLOBAL"),
  fileUrl: Joi.string().uri().optional(),
  version: Joi.number().integer().min(1).default(1),
});

export function validateReport(data) {
  const { error } = reportSchema.validate(data, { abortEarly: false });
  if (error) {
    const details = error.details.map((d) => ({
      field: d.path.join("."),
      message: d.message,
    }));
    throw new AppError(
      "VALIDATION_ERROR",
      "Erreur de validation Report",
      400,
      details
    );
  }
}

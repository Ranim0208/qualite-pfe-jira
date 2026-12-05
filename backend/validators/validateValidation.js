import Joi from "joi";
import AppError from "../utils/AppError.js";

const schema = Joi.object({
  status: Joi.string().valid("VALIDATED", "REJECTED").required(),
  meeting: Joi.string().allow(null, ""),
  note: Joi.string().allow("", null),
});

export function validateValidation(data) {
  const { error } = schema.validate(data, { abortEarly: false });
  if (error) {
    const details = error.details.map((d) => ({
      field: d.path.join("."),
      message: d.message,
    }));
    throw new AppError(
      "VALIDATION_ERROR",
      "Erreur de validation Validation",
      400,
      details
    );
  }
}

import Joi from "joi";
import AppError from "../utils/AppError.js";

const schema = Joi.object({
  date: Joi.alternatives()
    .try(Joi.date().iso(), Joi.string().isoDate())
    .optional(),
  agenda: Joi.string().min(3).max(1000).optional(),
  referencedUserStory: Joi.string().allow(null, "").optional(),
  referencedTask: Joi.string().allow(null, "").optional(),
  referencedReportVersion: Joi.string().allow(null, "").optional(),
  content: Joi.string().allow("", null).optional(),
}).min(1);

export function validateMeetingUpdate(data) {
  console.log("🔍 Données reçues pour validation update:", data);

  const { error, value } = schema.validate(data, {
    abortEarly: false,
    stripUnknown: true,
    convert: true,
  });

  if (error) {
    console.log("❌ Erreurs de validation:", error.details);
    const details = error.details.map((d) => ({
      field: d.path.join("."),
      message: d.message.replace(/['"]+/g, ""),
      type: d.type,
    }));

    throw new AppError(
      "VALIDATION_ERROR",
      "Erreur de validation Meeting Update",
      400,
      details
    );
  }

  console.log("✅ Données validées avec succès:", value);
  return value;
}

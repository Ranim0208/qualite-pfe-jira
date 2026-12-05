import Joi from "joi";
import AppError from "../utils/AppError.js";

const meetingSchema = Joi.object({
  project: Joi.string().required(),
  date: Joi.date().required(),
  agenda: Joi.string().min(3).required(),
  referencedUserStory: Joi.string().allow(null, "").optional(),
  referencedTask: Joi.string().allow(null, "").optional(),
  referencedReportVersion: Joi.string().allow(null, "").optional(),
  content: Joi.string().allow("", null).optional(),
});

export function validateMeeting(data) {
  const { error, value } = meetingSchema.validate(data, {
    abortEarly: false,
    stripUnknown: true,
  });

  if (error) {
    const details = error.details.map((d) => ({
      field: d.path.join("."),
      message: d.message.replace(/['"]+/g, ""),
      type: d.type,
    }));

    throw new AppError(
      "VALIDATION_ERROR",
      "Erreur de validation Meeting",
      400,
      details
    );
  }

  return value;
}

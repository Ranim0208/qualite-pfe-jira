import Joi from "joi";
import AppError from "../utils/AppError.js";

const userStorySchema = Joi.object({
  title: Joi.string().required(),
  description: Joi.string().required(),
  status: Joi.string().valid("To DO", "In Progress", "Done").default("To DO"),
});

export function validateUserStory(data) {
  const { error } = userStorySchema.validate(data, { abortEarly: false });
  if (error) {
    const details = error.details.map((d) => ({
      field: d.path.join("."),
      message: d.message,
    }));
    throw new AppError(
      "VALIDATION_ERROR",
      "Erreur de validation User Story",
      400,
      details
    );
  }
}

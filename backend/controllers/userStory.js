import { UserStory } from "../models/userStory.js";
import { Sprint } from "../models/sprint.js";
import AppError from "../utils/AppError.js";

export const createUserStory = async (req, res, next) => {
  try {
    const { title, description, status } = req.body;
    const { sprintId } = req.params;

    if (!title || !description) {
      throw new AppError(
        "VALIDATION_ERROR",
        "Titre et description sont obligatoires",
        400,
        ["title", "description"],
      );
    }

    // 🎯 Liste des statuts autorisés
    const allowedStatus = ["To Do", "In Progress", "Done"];

    // ⚠️ Validation du statut
    if (status && !allowedStatus.includes(status)) {
      throw new AppError(
        "INVALID_STATUS",
        `Le statut doit être l'un de : ${allowedStatus.join(", ")}`,
        400,
      );
    }

    const sprint = await Sprint.findById(sprintId);
    if (!sprint) {
      throw new AppError("NOT_FOUND", "Sprint lié inexistant", 404, [sprintId]);
    }

    // ✔️ Vérifier l’unicité du titre dans ce sprint
    const existingUserStory = await UserStory.findOne({
      sprint: sprintId,
      title: title.trim(),
    });

    if (existingUserStory) {
      throw new AppError(
        "CONFLICT",
        `Une user story avec le titre "${title}" existe déjà dans ce sprint`,
        409,
      );
    }

    const userStory = await UserStory.create({
      title: title.trim(),
      description: description.trim(),
      status: status || "To Do",
      sprint: sprintId,
    });

    res.status(201).json(userStory);
  } catch (error) {
    next(error);
  }
};

export const listUserStories = async (req, res, next) => {
  try {
    const { sprintId } = req.params;

    const sprint = await Sprint.findById(sprintId);
    if (!sprint) {
      throw new AppError("NOT_FOUND", "Sprint lié inexistant", 404, [sprintId]);
    }

    const stories = await UserStory.find({ sprint: sprintId });
    res.status(200).json(stories);
  } catch (error) {
    next(error);
  }
};

export const updateUserStory = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { title, description, status } = req.body;

    const userStory = await UserStory.findById(id);
    if (!userStory) {
      throw new AppError("NOT_FOUND", "User Story non trouvée", 404, [id]);
    }

    if (title && title.trim() !== userStory.title) {
      const existingUserStory = await UserStory.findOne({
        sprint: userStory.sprint,
        title: title.trim(),
        _id: { $ne: id },
      });

      if (existingUserStory) {
        throw new AppError(
          "CONFLICT",
          `Une autre user story avec le titre "${title}" existe déjà dans ce sprint`,
          409,
        );
      }
    }

    if (title) userStory.title = title.trim();
    if (description !== undefined) userStory.description = description.trim();
    if (status) userStory.status = status;

    await userStory.save();
    res.status(200).json(userStory);
  } catch (error) {
    next(error);
  }
};

export const deleteUserStory = async (req, res, next) => {
  try {
    const { id } = req.params;

    const deletedStory = await UserStory.findByIdAndDelete(id);

    if (!deletedStory) {
      throw new AppError(
        "NOT_FOUND",
        "User Story non trouvée pour suppression",
        404,
        [id],
      );
    }

    res.status(200).json({ message: "User Story supprimée avec succès" });
  } catch (error) {
    next(error);
  }
};

import Task from "../models/task.js";
import { UserStory } from "../models/userStory.js";
import { JournalEvent } from "../models/JournalEvent.js";
import AppError from "../utils/AppError.js";

export const createTask = async (req, res, next) => {
  try {
    const role = req.auth.role;

    if (role !== "student" && role !== "admin") {
      throw new AppError(
        "FORBIDDEN",
        "Vous n'avez pas la permission de créer une tâche",
        403
      );
    }

    const { title, description } = req.body;
    const { userstoryId } = req.params;

    if (!title) {
      throw new AppError("VALIDATION_ERROR", "Title est requis", 400);
    }

    const userStory = await UserStory.findById(userstoryId);
    if (!userStory) {
      throw new AppError("NOT_FOUND", "User Story non trouvée", 404);
    }

    // 🔥 Check if same title already exists inside the same userStory
    // Le titre est échappé : sinon "." ou "(" seraient lus comme des symboles de regex.
    const titreEchappe = String(title).replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    const existingTask = await Task.findOne({
      userStory,
      title: { $regex: `^${titreEchappe}$`, $options: "i" }, // case-insensitive match
    });

    if (existingTask) {
      return res.status(400).json({
        error: "Une tâche avec ce titre existe déjà dans cette User Story",
      });
    }

    const task = await Task.create({
      title,
      description,
      userStory: userstoryId,
      status: "ToDo",
      validated: false,
    });

    res.status(201).json(task);
  } catch (err) {
    next(err);
  }
};

export const getTasksByUserStory = async (req, res, next) => {
  try {
    const { userstoryId } = req.params;
    const tasks = await Task.find({ userStory: userstoryId });
    res.json(tasks);
  } catch (err) {
    next(err);
  }
};

export const updateTask = async (req, res, next) => {
  try {
    const { taskId, userstoryId } = req.params;
    const { title, description, status } = req.body;
    const role = req.auth.role;

    if (role !== "student" && role !== "admin") {
      throw new AppError(
        "FORBIDDEN",
        "Vous n'avez pas la permission de modifier cette tâche",
        403
      );
    }

    const task = await Task.findById(taskId);
    if (!task) {
      throw new AppError("NOT_FOUND", "Task non trouvée", 404);
    }

    if (task.userStory.toString() !== userstoryId) {
      throw new AppError(
        "VALIDATION_ERROR",
        "Cette task n'appartient pas à cette user story",
        400
      );
    }

    const oldStatus = task.status;
    const oldValidated = task.validated;
    let hasChanges = false;

    if (title && title !== task.title) {
      task.title = title;
      hasChanges = true;
    }

    if (description !== undefined && description !== task.description) {
      task.description = description;
      hasChanges = true;
    }

    const validStatuses = ["ToDo", "InProgress", "Standby", "Done"];
    if (status) {
      if (!validStatuses.includes(status)) {
        throw new AppError("VALIDATION_ERROR", "Status invalide", 400);
      }
      if (status !== task.status) {
        task.status = status;
        hasChanges = true;
      }
    }

    if (hasChanges) {
      task.history.push({
        oldStatus,
        newStatus: task.status,
        oldValidated,
        newValidated: task.validated,
        changedBy: req.auth.userId,
        role,
        changedAt: new Date(),
      });

      await task.save();

      if (oldStatus !== task.status) {
        const userStoryDoc = await UserStory.findById(task.userStory).populate({
          path: "sprint",
          populate: { path: "project" },
        });

        await JournalEvent.create({
          project: userStoryDoc?.sprint?.project?._id || null,
          type: "TASK_STATUS_CHANGE",
          payload: {
            taskId: task._id,
            taskTitle: task.title,
            oldStatus,
            newStatus: task.status,
            changedBy: req.auth.userId,
            userStoryId: task.userStory,
          },
        });
      }
    } else {
      return res.status(200).json({
        message: "Aucune modification détectée",
        task,
      });
    }

    res.status(200).json(task);
  } catch (err) {
    next(err);
  }
};
export const getTaskHistory = async (req, res, next) => {
  try {
    const { taskId, userstoryId } = req.params;

    const task = await Task.findById(taskId).populate(
      "history.changedBy",
      "name role"
    );

    if (!task) {
      throw new AppError("NOT_FOUND", "Task non trouvée", 404);
    }

    if (task.userStory.toString() !== userstoryId) {
      throw new AppError(
        "VALIDATION_ERROR",
        "Cette task n'appartient pas à cette user story",
        400
      );
    }

    res.json(task.history);
  } catch (err) {
    next(err);
  }
};

export const deleteTask = async (req, res, next) => {
  try {
    const { taskId, userstoryId } = req.params;
    const role = req.auth.role;
    const userId = req.auth.userId;

    // Admin and student can delete
    if (role !== "admin" && role !== "student") {
      return res.status(403).json({
        error: "Vous n'avez pas la permission de supprimer cette tâche",
      });
    }

    const task = await Task.findById(taskId);
    if (!task) {
      return res.status(404).json({ error: "Task non trouvée" });
    }

    if (task.userStory.toString() !== userstoryId) {
      throw new AppError(
        "VALIDATION_ERROR",
        "Cette task n'appartient pas à cette user story",
        400
      );
    }

    await Task.findByIdAndDelete(taskId);

    return res.status(200).json({
      message: "Tâche supprimée avec succès",
      taskId,
    });
  } catch (err) {
    next(err);
  }
};

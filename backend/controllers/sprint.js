import { Sprint } from "../models/sprint.js";
import { Project } from "../models/project.js";
import AppError from "../utils/AppError.js";

export const createSprint = async (req, res, next) => {
  try {
    const { name, goal, startDate, endDate } = req.body;
    const { projectId } = req.params;

    const project = await Project.findById(projectId);
    if (!project) {
      throw new AppError("NOT_FOUND", "Projet introuvable", 404);
    }

    if (
      project.student.toString() !== req.auth.userId &&
      req.auth.role !== "admin"
    ) {
      throw new AppError(
        "FORBIDDEN",
        "Seul le propriétaire ou admin peut créer un sprint",
        403
      );
    }

    if (!name || !goal || !startDate || !endDate) {
      throw new AppError(
        "VALIDATION_ERROR",
        "Les champs name, goal, startDate et endDate sont requis",
        400
      );
    }

    const start = new Date(startDate);
    const end = new Date(endDate);

    if (isNaN(start.getTime()) || isNaN(end.getTime())) {
      throw new AppError(
        "VALIDATION_ERROR",
        "Les dates fournies ne sont pas valides",
        400
      );
    }

    if (start >= end) {
      throw new AppError(
        "VALIDATION_ERROR",
        "La date de début doit être antérieure à la date de fin",
        400
      );
    }

    const existingSprint = await Sprint.findOne({
      project: projectId,
      name: name.trim(),
    });

    if (existingSprint) {
      throw new AppError(
        "CONFLICT",
        `Un sprint nommé "${name}" existe déjà dans ce projet`,
        409
      );
    }

    const sprint = await Sprint.create({
      project: projectId,
      name: name.trim(),
      goal: goal.trim(),
      startDate: start,
      endDate: end,
    });

    res.status(201).json(sprint);
  } catch (err) {
    next(err);
  }
};

export const listSprints = async (req, res, next) => {
  try {
    const sprints = await Sprint.find({ project: req.params.projectId }).sort(
      "startDate"
    );
    res.json(sprints);
  } catch (err) {
    next(err);
  }
};

export const updateSprint = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { name, goal, startDate, endDate } = req.body;

    const sprint = await Sprint.findById(id).populate("project");
    if (!sprint) {
      throw new AppError("NOT_FOUND", "Sprint introuvable", 404);
    }

    const ownerId = sprint.project.student.toString();
    if (ownerId !== req.auth.userId && req.auth.role !== "admin") {
      throw new AppError(
        "FORBIDDEN",
        "Seul le propriétaire ou admin peut modifier",
        403
      );
    }

    if (name && name.trim() !== sprint.name) {
      const existingSprint = await Sprint.findOne({
        project: sprint.project._id,
        name: name.trim(),
        _id: { $ne: id }, 
      });

      if (existingSprint) {
        throw new AppError(
          "CONFLICT",
          `Un autre sprint nommé "${name}" existe déjà dans ce projet`,
          409
        );
      }
    }

    const newStartDate = startDate ? new Date(startDate) : sprint.startDate;
    const newEndDate = endDate ? new Date(endDate) : sprint.endDate;

    if (startDate && isNaN(newStartDate.getTime())) {
      throw new AppError(
        "VALIDATION_ERROR",
        "La date de début fournie n'est pas valide",
        400
      );
    }

    if (endDate && isNaN(newEndDate.getTime())) {
      throw new AppError(
        "VALIDATION_ERROR",
        "La date de fin fournie n'est pas valide",
        400
      );
    }

    if (newStartDate >= newEndDate) {
      throw new AppError(
        "VALIDATION_ERROR",
        "La date de début doit être antérieure à la date de fin",
        400
      );
    }

    if (name) sprint.name = name.trim();
    if (goal !== undefined) sprint.goal = goal.trim();
    if (startDate) sprint.startDate = newStartDate;
    if (endDate) sprint.endDate = newEndDate;

    await sprint.save();
    res.json(sprint);
  } catch (err) {
    next(err);
  }
};

export const deleteSprint = async (req, res, next) => {
  try {
    const sprint = await Sprint.findById(req.params.id).populate("project");
    if (!sprint) {
      throw new AppError("NOT_FOUND", "Sprint introuvable", 404);
    }

    const ownerId = sprint.project.student.toString();
    if (ownerId !== req.auth.userId && req.auth.role !== "admin") {
      throw new AppError(
        "FORBIDDEN",
        "Seul le propriétaire ou admin peut supprimer",
        403
      );
    }

    await sprint.deleteOne();
    res.json({ message: "Sprint supprimé avec succès" });
  } catch (err) {
    next(err);
  }
};

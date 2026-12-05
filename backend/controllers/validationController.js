import AppError from "../utils/AppError.js";
import Task from "../models/task.js";
import { Validation } from "../models/validation.js";
import { Meeting } from "../models/meeting.js";
import { JournalEvent } from "../models/JournalEvent.js";
import { UserStory } from "../models/userStory.js";
import { Sprint } from "../models/sprint.js";
import { Project } from "../models/project.js";
import { validateValidation } from "../validators/validateValidation.js";

// ─────────────────────────────────────────────
// Créer une validation pour une tâche
// ─────────────────────────────────────────────
export const createValidation = async (req, res, next) => {
  try {
    validateValidation(req.body);

    const { taskId } = req.params;
    const { status, meeting: meetingId, note } = req.body;

    // Récupérer la tâche avec sa hiérarchie complète
    const task = await Task.findById(taskId).populate({
      path: "userStory",
      populate: {
        path: "sprint",
        populate: { path: "project" },
      },
    });

    if (!task) throw new AppError("NOT_FOUND", "Tâche introuvable", 404);

    const project = task.userStory?.sprint?.project;
    if (!project) {
      throw new AppError("BAD_REQUEST", "Projet lié introuvable", 400);
    }

    // Convertir les ObjectId en string pour comparaison fiable
    const userIdStr = String(req.auth.userId);
    const supervisorIdStr = String(project.supervisor);
    const companyIdStr = String(project.company);

    // Vérification stricte des permissions selon le rôle
    if (req.auth.role === "supervisor") {
      if (userIdStr !== supervisorIdStr) {
        throw new AppError(
          "FORBIDDEN",
          `Vous n'êtes pas le superviseur assigné à ce projet`,
          403,
        );
      }
    } else if (req.auth.role === "company") {
      if (userIdStr !== companyIdStr) {
        throw new AppError(
          "FORBIDDEN",
          `Vous n'êtes pas la company assignée à ce projet`,
          403,
        );
      }
    } else if (req.auth.role !== "admin") {
      throw new AppError(
        "FORBIDDEN",
        "Seuls les supervisors, companies et admins peuvent valider des tâches",
        403,
      );
    }

    // La tâche doit être en statut "Done" pour être validée
    if (task.status !== "Done") {
      throw new AppError(
        "BAD_REQUEST",
        "Seules les tâches en 'Done' peuvent être validées",
        400,
      );
    }

    // Vérifier la réunion associée si fournie
    let meeting = null;
    if (meetingId) {
      meeting = await Meeting.findById(meetingId);
      if (!meeting)
        throw new AppError("NOT_FOUND", "Réunion liée introuvable", 404);
    }

    // Créer la validation
    const validation = new Validation({
      task: task._id,
      author: req.auth.userId,
      meeting: meeting ? meeting._id : null,
      status,
      note: note || "",
      date: new Date(),
    });
    await validation.save();

    // Récupérer toutes les validations de cette tâche (triées par date décroissante)
    const allValidations = await Validation.find({ task: taskId })
      .populate("author", "role")
      .sort("-date");

    const companyValidation = allValidations.find(
      (v) => v.author.role === "company",
    );
    const supervisorValidation = allValidations.find(
      (v) => v.author.role === "supervisor",
    );

    // Sauvegarder l'état précédent pour l'historique
    const oldValidated = task.validated || false;
    const oldStatus = task.status;

    // Logique de validation combinée
    if (
      companyValidation?.status === "REJECTED" ||
      supervisorValidation?.status === "REJECTED"
    ) {
      // Si l'un des deux rejette → retour à ToDo
      task.status = "ToDo";
      task.validated = false;
    } else if (
      companyValidation?.status === "VALIDATED" &&
      supervisorValidation?.status === "VALIDATED"
    ) {
      // Les deux ont validé → tâche pleinement validée
      task.status = "Done";
      task.validated = true;
    } else {
      // En attente de la deuxième validation
      task.status = "Done";
      task.validated = false;
    }

    // Ajouter à l'historique de la tâche
    task.history.push({
      oldStatus,
      newStatus: task.status,
      oldValidated,
      newValidated: task.validated,
      changedBy: req.auth.userId,
      role: req.auth.role,
      changedAt: new Date(),
    });

    await task.save();

    // Enregistrer l'événement dans le journal du projet
    await JournalEvent.create({
      project: project._id,
      type: "TASK_VALIDATION",
      payload: {
        taskId: task._id,
        taskTitle: task.title,
        validationId: validation._id,
        validatedBy: req.auth.userId,
        validationStatus: status,
        meetingId: meeting ? meeting._id : null,
        date: validation.date,
        fullyValidated: task.validated,
      },
    });

    const populatedValidation = await Validation.findById(validation._id)
      .populate("author", "name email role")
      .populate("meeting", "date agenda status");

    // Message de retour contextuel
    let message = "";
    if (status === "REJECTED") {
      message = "Tâche rejetée. Retour à 'ToDo'.";
    } else if (task.validated) {
      message = "Tâche validée par company ET supervisor !";
    } else {
      message = `En attente de validation par ${
        !companyValidation ? "company" : "supervisor"
      }.`;
    }

    res.status(201).json({
      success: true,
      validation: populatedValidation,
      message,
      taskStatus: {
        status: task.status,
        validated: task.validated,
      },
    });
  } catch (err) {
    next(err);
  }
};

// ─────────────────────────────────────────────
// Lister les validations d'une tâche spécifique
// ─────────────────────────────────────────────
export const listValidationsForTask = async (req, res, next) => {
  try {
    const { taskId } = req.params;

    const task = await Task.findById(taskId).populate({
      path: "userStory",
      populate: {
        path: "sprint",
        populate: { path: "project" },
      },
    });

    if (!task) throw new AppError("NOT_FOUND", "Tâche introuvable", 404);

    const project = task.userStory?.sprint?.project;
    if (!project)
      throw new AppError("BAD_REQUEST", "Projet lié introuvable", 400);

    const userIdStr = String(req.auth.userId);
    const supervisorIdStr = String(project.supervisor);
    const companyIdStr = String(project.company);
    const studentIdStr = String(project.student);

    // Vérification des permissions selon le rôle
    if (req.auth.role === "student") {
      if (userIdStr !== studentIdStr) {
        throw new AppError(
          "FORBIDDEN",
          "Vous ne pouvez voir que les validations de vos propres tâches",
          403,
        );
      }
    } else if (req.auth.role === "supervisor") {
      if (userIdStr !== supervisorIdStr) {
        throw new AppError(
          "FORBIDDEN",
          "Vous ne pouvez voir que les validations des projets que vous supervisez",
          403,
        );
      }
    } else if (req.auth.role === "company") {
      if (userIdStr !== companyIdStr) {
        throw new AppError(
          "FORBIDDEN",
          "Vous ne pouvez voir que les validations de vos projets",
          403,
        );
      }
    }
    // Admin peut tout voir

    const validations = await Validation.find({ task: taskId })
      .sort("-date")
      .populate("author", "name email role")
      .populate("meeting", "date agenda status");

    res.json({
      success: true,
      count: validations.length,
      validations,
    });
  } catch (err) {
    next(err);
  }
};

// ─────────────────────────────────────────────
// Lister toutes les validations (filtrées selon le rôle)
// ─────────────────────────────────────────────
export const listAllValidations = async (req, res, next) => {
  try {
    const { status, authorId, meetingId } = req.query;

    const filter = {};
    if (status) filter.status = status;
    if (authorId) filter.author = authorId;
    if (meetingId) filter.meeting = meetingId;

    let validations;

    if (req.auth.role === "admin") {
      // Admin voit tout
      validations = await Validation.find(filter)
        .sort("-date")
        .populate("task", "title status validated")
        .populate("author", "name email role")
        .populate("meeting", "date agenda");
    } else {
      // Récupérer les projets liés à l'utilisateur selon son rôle
      const projectFilter = {};
      if (req.auth.role === "student") {
        projectFilter.student = req.auth.userId;
      } else if (req.auth.role === "supervisor") {
        projectFilter.supervisor = req.auth.userId;
      } else if (req.auth.role === "company") {
        projectFilter.company = req.auth.userId;
      }

      const projects = await Project.find(projectFilter).select("_id");
      const projectIds = projects.map((p) => p._id);

      const sprints = await Sprint.find({
        project: { $in: projectIds },
      }).select("_id");
      const sprintIds = sprints.map((s) => s._id);

      const userStories = await UserStory.find({
        sprint: { $in: sprintIds },
      }).select("_id");
      const userStoryIds = userStories.map((us) => us._id);

      const tasks = await Task.find({
        userStory: { $in: userStoryIds },
      }).select("_id");
      const taskIds = tasks.map((t) => t._id);

      filter.task = { $in: taskIds };

      validations = await Validation.find(filter)
        .sort("-date")
        .populate("task", "title status validated")
        .populate("author", "name email role")
        .populate("meeting", "date agenda");
    }

    res.json({
      success: true,
      count: validations.length,
      validations,
    });
  } catch (err) {
    next(err);
  }
};

// ─────────────────────────────────────────────
// Obtenir une validation par son ID
// ─────────────────────────────────────────────
export const getValidationById = async (req, res, next) => {
  try {
    const { id } = req.params;

    const validation = await Validation.findById(id)
      .populate("task", "title status description validated")
      .populate("author", "name email role")
      .populate("meeting", "date agenda content status");

    if (!validation)
      throw new AppError("NOT_FOUND", "Validation introuvable", 404);

    const task = await Task.findById(validation.task._id).populate({
      path: "userStory",
      populate: {
        path: "sprint",
        populate: { path: "project" },
      },
    });

    const project = task?.userStory?.sprint?.project;
    if (!project)
      throw new AppError("BAD_REQUEST", "Projet lié introuvable", 400);

    const userIdStr = String(req.auth.userId);
    const supervisorIdStr = String(project.supervisor);
    const companyIdStr = String(project.company);
    const studentIdStr = String(project.student);

    // Vérification des permissions
    if (req.auth.role === "student") {
      if (userIdStr !== studentIdStr) {
        throw new AppError("FORBIDDEN", "Accès refusé", 403);
      }
    } else if (req.auth.role === "supervisor") {
      if (userIdStr !== supervisorIdStr) {
        throw new AppError("FORBIDDEN", "Accès refusé", 403);
      }
    } else if (req.auth.role === "company") {
      if (userIdStr !== companyIdStr) {
        throw new AppError("FORBIDDEN", "Accès refusé", 403);
      }
    }
    // Admin peut tout voir

    res.json({
      success: true,
      validation,
    });
  } catch (err) {
    next(err);
  }
};

// ─────────────────────────────────────────────
// Supprimer une validation (admin uniquement)
// ─────────────────────────────────────────────
export const deleteValidation = async (req, res, next) => {
  try {
    const { id } = req.params;

    if (req.auth.role !== "admin") {
      throw new AppError("FORBIDDEN", "Accès refusé", 403);
    }

    const validation = await Validation.findById(id);
    if (!validation)
      throw new AppError("NOT_FOUND", "Validation introuvable", 404);

    await Validation.findByIdAndDelete(id);

    res.json({
      success: true,
      message: "Validation supprimée avec succès",
    });
  } catch (err) {
    next(err);
  }
};

// ─────────────────────────────────────────────
// Statistiques de validation d'un projet
// ─────────────────────────────────────────────
export const getValidationStats = async (req, res, next) => {
  try {
    const { projectId } = req.params;

    const project = await Project.findById(projectId);
    if (!project) throw new AppError("NOT_FOUND", "Projet introuvable", 404);

    const userIdStr = String(req.auth.userId);
    const supervisorIdStr = String(project.supervisor);
    const companyIdStr = String(project.company);
    const studentIdStr = String(project.student);

    // Vérification des permissions
    if (req.auth.role === "student") {
      if (userIdStr !== studentIdStr) {
        throw new AppError("FORBIDDEN", "Accès refusé à ce projet", 403);
      }
    } else if (req.auth.role === "supervisor") {
      if (userIdStr !== supervisorIdStr) {
        throw new AppError("FORBIDDEN", "Accès refusé à ce projet", 403);
      }
    } else if (req.auth.role === "company") {
      if (userIdStr !== companyIdStr) {
        throw new AppError("FORBIDDEN", "Accès refusé à ce projet", 403);
      }
    }
    // Admin peut tout voir

    const sprints = await Sprint.find({ project: projectId });
    const sprintIds = sprints.map((s) => s._id);

    const userStories = await UserStory.find({ sprint: { $in: sprintIds } });
    const userStoryIds = userStories.map((us) => us._id);

    const tasks = await Task.find({ userStory: { $in: userStoryIds } });
    const taskIds = tasks.map((t) => t._id);

    const validations = await Validation.find({
      task: { $in: taskIds },
    }).populate("author", "role");

    const fullyValidatedTasks = tasks.filter((t) => t.validated === true);
    const pendingValidationTasks = tasks.filter(
      (t) => t.status === "Done" && !t.validated,
    );

    const stats = {
      totalValidations: validations.length,
      validated: validations.filter((v) => v.status === "VALIDATED").length,
      rejected: validations.filter((v) => v.status === "REJECTED").length,
      byRole: {
        company: validations.filter((v) => v.author?.role === "company").length,
        supervisor: validations.filter((v) => v.author?.role === "supervisor")
          .length,
      },
      tasks: {
        total: tasks.length,
        fullyValidated: fullyValidatedTasks.length,
        pendingValidation: pendingValidationTasks.length,
        done: tasks.filter((t) => t.status === "Done").length,
      },
    };

    res.json({
      success: true,
      projectId,
      stats,
    });
  } catch (err) {
    next(err);
  }
};

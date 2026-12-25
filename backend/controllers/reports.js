import fs from "fs";
import path from "path";
import AppError from "../utils/AppError.js";
import { Report } from "../models/report.js";
import { Sprint } from "../models/sprint.js";
import { Project } from "../models/project.js";
import { UserStory } from "../models/userStory.js";
import { fileURLToPath } from "url";
import { JournalEvent } from "../models/JournalEvent.js";
import mongoose from "mongoose";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// ==================== UPLOAD RAPPORT ====================
export const uploadReport = async (req, res, next) => {
  try {
    const { projectId, sprintId } = req.params;
    const { title, notes } = req.body;
    const uploadedBy = req.auth.userId;

    if (!title) {
      throw new AppError("REP001", "Le titre est obligatoire", 400);
    }

    // Vérifier que le projet existe et que l'étudiant y a accès
    const project = await Project.findById(projectId);
    if (!project) {
      throw new AppError("NOT_FOUND", "Projet introuvable", 404);
    }

    // Vérifier que l'étudiant est bien le propriétaire du projet
    if (project.student.toString() !== uploadedBy) {
      throw new AppError(
        "FORBIDDEN",
        "Vous n'êtes pas le propriétaire de ce projet",
        403,
      );
    }

    // Chercher si un rapport avec le même titre existe déjà
    const lastReport = await Report.findOne({
      title,
      project: projectId,
      sprint: sprintId || null,
    }).sort({ version: -1 });

    const version = lastReport ? lastReport.version + 1 : 1;

    if (!req.file) {
      throw new AppError("VALIDATION_ERROR", "Le fichier est obligatoire", 400);
    }

    // Construire l'URL du fichier (chemin relatif)
    const fileUrl = req.file.path.replace(/\\/g, "/");

    const report = new Report({
      title,
      project: projectId,
      sprint: sprintId || null,
      type: "UPLOAD",
      fileUrl: fileUrl,
      notes,
      uploadedBy,
      version,
    });

    await report.save();

    // Event journal
    await JournalEvent.create({
      project: report.project,
      type: "REPORT_UPLOADED",
      payload: {
        reportId: report._id,
        reportTitle: report.title,
        version: report.version,
        type: report.type,
        uploadedBy,
      },
    });

    // Populer les informations avant de répondre
    const populatedReport = await Report.findById(report._id)
      .populate("uploadedBy", "name email")
      .populate("sprint", "name");

    res.status(201).json(populatedReport);
  } catch (error) {
    next(error);
  }
};

// ==================== LISTER RAPPORTS D'UN PROJET ====================
export const listProjectReports = async (req, res, next) => {
  try {
    const { projectId, sprintId } = req.params;
    const userId = req.auth.userId;
    const userRole = req.auth.role;

    // Vérifier que le projet existe
    const project = await Project.findById(projectId);
    if (!project) {
      throw new AppError("NOT_FOUND", "Projet introuvable", 404);
    }

    // Vérifier les permissions selon le rôle
    if (userRole === "student") {
      if (project.student.toString() !== userId) {
        throw new AppError("FORBIDDEN", "Accès non autorisé", 403);
      }
    } else if (userRole === "supervisor") {
      if (project.supervisor.toString() !== userId) {
        throw new AppError("FORBIDDEN", "Accès non autorisé", 403);
      }
    } else if (userRole === "company") {
      if (project.company.toString() !== userId) {
        throw new AppError("FORBIDDEN", "Accès non autorisé", 403);
      }
    }

    // Construire le filtre
    const match = { project: new mongoose.Types.ObjectId(projectId) };
    if (sprintId) {
      match.sprint = new mongoose.Types.ObjectId(sprintId);
    }

    // Récupérer les rapports avec agrégation
    const reports = await Report.aggregate([
      { $match: match },
      { $sort: { version: -1, createdAt: -1 } },
      {
        $group: {
          _id: "$title",
          report: { $first: "$$ROOT" },
        },
      },
      { $replaceRoot: { newRoot: "$report" } },
      { $sort: { createdAt: -1 } },
    ]);

    // Populer les informations
    const populatedReports = await Report.populate(reports, [
      { path: "uploadedBy", select: "name email" },
      { path: "sprint", select: "name" },
    ]);

    res.status(200).json(populatedReports);
  } catch (error) {
    next(error);
  }
};

// ==================== TÉLÉCHARGER/VISUALISER RAPPORT ====================
export const downloadReportForSupervisor = async (req, res, next) => {
  try {
    const report = await Report.findById(req.params.reportId).populate(
      "project",
    );
    if (!report) {
      throw new AppError("REP003", "Rapport introuvable", 404);
    }

    const userId = req.auth.userId;
    const userRole = req.auth.role;

    // Vérifier les permissions
    if (userRole === "student") {
      if (report.project.student.toString() !== userId) {
        throw new AppError("FORBIDDEN", "Accès non autorisé", 403);
      }
    } else if (userRole === "supervisor") {
      if (report.project.supervisor.toString() !== userId) {
        throw new AppError("FORBIDDEN", "Accès non autorisé", 403);
      }
    } else if (userRole === "company") {
      if (report.project.company.toString() !== userId) {
        throw new AppError("FORBIDDEN", "Accès non autorisé", 403);
      }
    }

    const filePath = path.join(__dirname, "../", report.fileUrl);

    // Vérifier que le fichier existe
    if (!fs.existsSync(filePath)) {
      throw new AppError("NOT_FOUND", "Fichier non trouvé", 404);
    }

    // Pour la visualisation (afficher dans le navigateur)
    res.setHeader("Content-Disposition", "inline");
    res.sendFile(filePath);
  } catch (err) {
    next(err);
  }
};

// ==================== LISTER VERSIONS D'UN RAPPORT ====================
export const listReportVersions = async (req, res, next) => {
  try {
    const { reportId } = req.params;

    const report = await Report.findById(reportId);
    if (!report) {
      throw new AppError("NOT_FOUND", "Rapport introuvable", 404);
    }

    const versions = await Report.find({
      title: report.title,
      project: report.project,
      sprint: report.sprint || null,
    })
      .populate("uploadedBy", "name email")
      .populate("sprint", "name")
      .sort({ version: -1, createdAt: -1 });

    res.status(200).json(versions);
  } catch (error) {
    next(error);
  }
};

// ==================== CONTRÔLE DU PROPRIÉTAIRE ====================
const findOwnReport = async (reportId, userId) => {
  const report = await Report.findById(reportId).populate("project");
  if (!report) {
    throw new AppError("NOT_FOUND", "Rapport introuvable", 404);
  }
  if (report.project?.student?.toString() !== userId) {
    throw new AppError("FORBIDDEN", "Accès non autorisé", 403);
  }
  return report;
};

// ==================== METTRE À JOUR RAPPORT ====================
export const updateReport = async (req, res, next) => {
  try {
    const report = await findOwnReport(req.params.reportId, req.auth.userId);

    // Seuls le titre et les notes sont modifiables
    const { title, notes } = req.body;
    if (title) report.title = title;
    if (notes !== undefined) report.notes = notes;
    await report.save();

    res.status(200).json(report);
  } catch (error) {
    next(error);
  }
};

// ==================== SUPPRIMER RAPPORT ====================
export const deleteReport = async (req, res, next) => {
  try {
    const report = await findOwnReport(req.params.reportId, req.auth.userId);
    await report.deleteOne();

    res.status(200).json({ message: "Rapport supprimé avec succès" });
  } catch (error) {
    next(error);
  }
};

// ==================== GÉNÉRER RAPPORT SPRINT ====================
export const generateSprintReport = async (req, res, next) => {
  try {
    const { sprintId } = req.params;

    const sprint = await Sprint.findById(sprintId).populate("project").lean();
    if (!sprint) {
      throw new AppError("REP002", "Sprint inexistant", 404);
    }

    const userStories = await UserStory.find({ sprint: sprintId }).lean();

    const reportData = {
      project: {
        id: sprint.project._id,
        title: sprint.project.title,
        description: sprint.project.description,
      },
      sprint: {
        id: sprint._id,
        name: sprint.name,
        goal: sprint.goal,
        startDate: sprint.startDate,
        endDate: sprint.endDate,
      },
      userStories: userStories.map((story) => ({
        id: story._id,
        title: story.title,
        description: story.description,
        status: story.status,
        priority: story.priority,
      })),
    };

    res.status(200).json(reportData);
  } catch (error) {
    next(error);
  }
};

// ==================== GÉNÉRER RAPPORT GLOBAL ====================
export const generateGlobalReport = async (req, res, next) => {
  try {
    const { projectId } = req.params;

    const project = await Project.findById(projectId).lean();
    if (!project) {
      throw new AppError("REP002", "Projet inexistant", 404);
    }

    const sprints = await Sprint.find({ project: projectId }).lean();

    const sprintsWithStories = await Promise.all(
      sprints.map(async (sprint) => {
        const userStories = await UserStory.find({ sprint: sprint._id }).lean();
        return {
          id: sprint._id,
          name: sprint.name,
          goal: sprint.goal,
          startDate: sprint.startDate,
          endDate: sprint.endDate,
          userStories,
        };
      }),
    );

    res.status(200).json({
      project,
      sprints: sprintsWithStories,
    });
  } catch (error) {
    next(error);
  }
};

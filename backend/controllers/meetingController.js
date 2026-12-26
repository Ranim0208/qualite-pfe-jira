import { Meeting } from "../models/meeting.js";
import { Project } from "../models/project.js";
import { UserStory } from "../models/userStory.js";
import Task from "../models/task.js";
import { Report } from "../models/report.js";
import AppError from "../utils/AppError.js";
import { JournalEvent } from "../models/JournalEvent.js";
import { validateMeeting } from "../validators/validateMeeting.js";
import { validateMeetingUpdate } from "../validators/validateMeetingUpdate.js";
import User from "../models/user.js";

export const createMeeting = async (req, res, next) => {
  try {
    console.log("📅 Création réunion - données reçues:", req.body);

    const validatedData = validateMeeting(req.body);

    const {
      project: projectId,
      date,
      agenda,
      referencedUserStory,
      referencedTask,
      referencedReportVersion,
    } = validatedData;

    const project = await Project.findById(projectId);
    if (!project) throw new AppError("NOT_FOUND", "Projet introuvable", 404);

    if (
      project.student.toString() !== req.auth.userId &&
      req.auth.role !== "admin"
    ) {
      throw new AppError(
        "FORBIDDEN",
        "Seul l'étudiant propriétaire peut planifier une réunion",
        403,
      );
    }

    const meetingDate = new Date(date);
    const startOfDay = new Date(meetingDate.setHours(0, 0, 0, 0));
    const endOfDay = new Date(meetingDate.setHours(23, 59, 59, 999));

    const existingMeetingByDate = await Meeting.findOne({
      project: projectId,
      date: {
        $gte: startOfDay,
        $lte: endOfDay,
      },
    });

    if (existingMeetingByDate) {
      throw new AppError(
        "CONFLICT",
        `Une réunion existe déjà pour ce projet à la date ${new Date(
          date,
        ).toLocaleDateString("fr-FR")}`,
        409,
      );
    }

    const existingMeetingByAgenda = await Meeting.findOne({
      project: projectId,
      agenda: agenda.trim(),
    });

    if (existingMeetingByAgenda) {
      throw new AppError(
        "CONFLICT",
        `Une réunion avec l'agenda "${agenda}" existe déjà dans ce projet`,
        409,
      );
    }

    if (referencedUserStory) {
      const us = await UserStory.findById(referencedUserStory);
      if (!us)
        throw new AppError(
          "NOT_FOUND",
          "User Story référencée introuvable",
          404,
        );
    }
    if (referencedTask) {
      const t = await Task.findById(referencedTask);
      if (!t)
        throw new AppError("NOT_FOUND", "Tâche référencée introuvable", 404);
    }
    if (referencedReportVersion) {
      const r = await Report.findById(referencedReportVersion);
      if (!r)
        throw new AppError(
          "NOT_FOUND",
          "Version de rapport référencée introuvable",
          404,
        );
    }

    const meeting = new Meeting({
      project: projectId,
      plannedBy: req.auth.userId,
      date,
      agenda: agenda.trim(),
      referencedUserStory: referencedUserStory || null,
      referencedTask: referencedTask || null,
      referencedReportVersion: referencedReportVersion || null,
      status: "PLANNED",
    });

    await meeting.save();

    await JournalEvent.create({
      project: projectId,
      type: "MEETING_CREATED",
      payload: {
        meetingId: meeting._id,
        plannedBy: req.auth.userId,
        date: meeting.date,
        agenda,
      },
    });

    console.log("✅ Réunion créée avec succès:", meeting._id);
    res.status(201).json(meeting);
  } catch (err) {
    console.error("❌ Erreur création réunion:", err);
    next(err);
  }
};

export const completeMeeting = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { content } = req.body;

    const meeting = await Meeting.findById(id).populate("project");
    if (!meeting) throw new AppError("NOT_FOUND", "Réunion introuvable", 404);

    if (
      meeting.project.student.toString() !== req.auth.userId &&
      req.auth.role !== "admin"
    ) {
      throw new AppError(
        "FORBIDDEN",
        "Seul l'étudiant propriétaire peut compléter la réunion",
        403,
      );
    }

    meeting.content = content || meeting.content;
    meeting.status = "COMPLETED";
    await meeting.save();

    await JournalEvent.create({
      project: meeting.project,
      type: "MEETING_COMPLETED",
      payload: {
        meetingId: meeting._id,
        date: meeting.date,
        agenda: meeting.agenda,
        completedBy: req.auth.userId,
      },
    });

    res.json(meeting);
  } catch (err) {
    next(err);
  }
};

/**
 * University supervisor validates the meeting content
 */
export const validateMeetingContent = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { status, note } = req.body;

    const meeting = await Meeting.findById(id).populate("project");
    if (!meeting) throw new AppError("NOT_FOUND", "Réunion introuvable", 404);

    if (req.auth.role !== "supervisor" && req.auth.role !== "admin") {
      throw new AppError(
        "FORBIDDEN",
        "Seul l'encadrant universitaire peut valider le contenu",
        403,
      );
    }

    if (meeting.status !== "COMPLETED") {
      throw new AppError(
        "BAD_REQUEST",
        "La réunion doit être complétée avant validation",
        400,
      );
    }

    meeting.validatedByUniversity = {
      by: req.auth.userId,
      date: new Date(),
      status,
      note: note || "",
    };

    await meeting.save();

    await JournalEvent.create({
      project: meeting.project._id,
      type: "MEETING_VALIDATED",
      payload: { meetingId: meeting._id, by: req.auth.userId, status },
    });

    res.json(meeting);
  } catch (err) {
    next(err);
  }
};
// Seuls les membres du projet et l'administrateur peuvent voir ses réunions
const verifierMembre = async (projectId, auth) => {
  const project = await Project.findById(projectId);
  const membres = {
    student: project?.student,
    supervisor: project?.supervisor,
    company: project?.company,
  };
  if (auth.role !== "admin" && String(membres[auth.role]) !== auth.userId) {
    throw new AppError(
      "FORBIDDEN",
      "Accès refusé aux réunions de ce projet",
      403,
    );
  }
};

/**
 * List meetings for a project (students and encadrants can view)
 */
export const listMeetings = async (req, res, next) => {
  try {
    const { projectId } = req.params;
    await verifierMembre(projectId, req.auth);
    const meetings = await Meeting.find({ project: projectId })
      .sort("-date")
      .populate("plannedBy", "name email")
      .populate("referencedUserStory", "title")
      .populate("referencedTask", "title")
      .populate("referencedReportVersion", "title");
    res.json(meetings);
  } catch (err) {
    next(err);
  }
};

/**
 * get one meeting
 */
export const getMeeting = async (req, res, next) => {
  try {
    const meeting = await Meeting.findById(req.params.id)
      .populate("plannedBy", "name email")
      .populate("referencedUserStory", "title")
      .populate("referencedTask", "title")
      .populate("referencedReportVersion", "title");
    if (!meeting) throw new AppError("NOT_FOUND", "Réunion introuvable", 404);

    // Seuls les membres du projet et l'admin peuvent lire la réunion
    const project = await Project.findById(meeting.project);
    const membres = {
      student: project?.student,
      supervisor: project?.supervisor,
      company: project?.company,
    };
    const autorise =
      req.auth.role === "admin" ||
      String(membres[req.auth.role]) === req.auth.userId;
    if (!autorise) {
      throw new AppError("FORBIDDEN", "Accès refusé à cette réunion", 403);
    }

    res.json(meeting);
  } catch (err) {
    next(err);
  }
};

/**
 * delete meeting (student owner or admin)
 */
export const deleteMeeting = async (req, res, next) => {
  try {
    const meeting = await Meeting.findById(req.params.id).populate("project");
    if (!meeting) throw new AppError("NOT_FOUND", "Réunion introuvable", 404);

    if (
      meeting.project.student.toString() !== req.auth.userId &&
      req.auth.role !== "admin"
    ) {
      throw new AppError(
        "FORBIDDEN",
        "Seul le propriétaire peut supprimer la réunion",
        403,
      );
    }

    await meeting.deleteOne();

    await JournalEvent.create({
      project: meeting.project._id,
      type: "MEETING_DELETED",
      payload: { meetingId: meeting._id, by: req.auth.userId },
    });

    res.json({ message: "Réunion supprimée" });
  } catch (err) {
    next(err);
  }
};

export const updateMeeting = async (req, res, next) => {
  try {
    const { id } = req.params;
    console.log("✏️ Mise à jour réunion - ID:", id, "Données:", req.body);

    const updates = validateMeetingUpdate(req.body);

    const meeting = await Meeting.findById(id).populate("project");
    if (!meeting) throw new AppError("NOT_FOUND", "Réunion introuvable", 404);

    if (
      meeting.project.student.toString() !== req.auth.userId &&
      req.auth.role !== "admin"
    ) {
      throw new AppError(
        "FORBIDDEN",
        "Seul l'étudiant propriétaire peut modifier la réunion",
        403,
      );
    }

    if (meeting.status === "COMPLETED" && updates.date) {
      throw new AppError(
        "BAD_REQUEST",
        "Impossible de modifier la date d'une réunion déjà complétée",
        400,
      );
    }

    if (updates.date) {
      const newDate = new Date(updates.date);
      const startOfDay = new Date(newDate.setHours(0, 0, 0, 0));
      const endOfDay = new Date(newDate.setHours(23, 59, 59, 999));

      const existingMeetingByDate = await Meeting.findOne({
        project: meeting.project._id,
        date: {
          $gte: startOfDay,
          $lte: endOfDay,
        },
        _id: { $ne: id },
      });

      if (existingMeetingByDate) {
        throw new AppError(
          "CONFLICT",
          `Une autre réunion existe déjà pour ce projet à la date ${newDate.toLocaleDateString(
            "fr-FR",
          )}`,
          409,
        );
      }
    }

    if (updates.agenda && updates.agenda.trim() !== meeting.agenda) {
      const existingMeetingByAgenda = await Meeting.findOne({
        project: meeting.project._id,
        agenda: updates.agenda.trim(),
        _id: { $ne: id },
      });

      if (existingMeetingByAgenda) {
        throw new AppError(
          "CONFLICT",
          `Une autre réunion avec l'agenda "${updates.agenda}" existe déjà dans ce projet`,
          409,
        );
      }
    }

    const allowedUpdates = [
      "date",
      "agenda",
      "referencedUserStory",
      "referencedTask",
      "referencedReportVersion",
      "content",
    ];
    allowedUpdates.forEach((field) => {
      if (updates[field] !== undefined) {
        if (field === "agenda") {
          meeting[field] = updates[field].trim();
        } else {
          meeting[field] = updates[field];
        }
      }
    });

    await meeting.save();

    await JournalEvent.create({
      project: meeting.project._id,
      type: "MEETING_UPDATED",
      payload: {
        meetingId: meeting._id,
        updatedBy: req.auth.userId,
        updates: Object.keys(updates),
      },
    });

    console.log("✅ Réunion mise à jour avec succès");
    res.json(meeting);
  } catch (err) {
    console.error("❌ Erreur mise à jour réunion:", err);
    next(err);
  }
};

export const updateMeetingStatus = async (req, res, next) => {
  try {
    console.log("🔄 Mise à jour statut - Body reçu:", req.body);

    const { id } = req.params;

    if (!req.body || typeof req.body !== "object") {
      throw new AppError(
        "BAD_REQUEST",
        "Corps de la requête invalide ou manquant",
        400,
      );
    }

    const { status } = req.body;

    if (!status) {
      throw new AppError(
        "BAD_REQUEST",
        "Le champ 'status' est requis. Valeurs autorisées: PLANNED, COMPLETED",
        400,
      );
    }

    const meeting = await Meeting.findById(id).populate("project");
    if (!meeting) throw new AppError("NOT_FOUND", "Réunion introuvable", 404);

    if (req.auth.role !== "supervisor" && req.auth.role !== "admin") {
      throw new AppError(
        "FORBIDDEN",
        "Seul l'encadrant universitaire peut modifier le statut",
        403,
      );
    }

    if (!["PLANNED", "COMPLETED"].includes(status)) {
      throw new AppError(
        "BAD_REQUEST",
        `Statut invalide: "${status}". Valeurs autorisées: PLANNED, COMPLETED`,
        400,
      );
    }

    const oldStatus = meeting.status;

    meeting.status = status;
    await meeting.save();

    await JournalEvent.create({
      project: meeting.project._id,
      type: "MEETING_STATUS_UPDATED",
      payload: {
        meetingId: meeting._id,
        updatedBy: req.auth.userId,
        oldStatus,
        newStatus: status,
      },
    });

    console.log(`✅ Statut réunion ${id} mis à jour: ${oldStatus} → ${status}`);
    res.json(meeting);
  } catch (err) {
    console.error("❌ Erreur mise à jour statut:", err);
    next(err);
  }
};

export const getMyMeetings = async (req, res, next) => {
  try {
    let filter = {};

    if (req.auth.role === "student") {
      const studentProjects = await Project.find({ student: req.auth.userId });
      const projectIds = studentProjects.map((p) => p._id);
      filter = { project: { $in: projectIds } };
    }

    const meetings = await Meeting.find(filter)
      .populate("project", "title student")
      .populate("plannedBy", "name email")
      .sort("-date")
      .lean();

    if (req.auth.role === "supervisor") {
      for (let meeting of meetings) {
        if (meeting.project && meeting.project.student) {
          const student = await User.findById(meeting.project.student)
            .select("name email")
            .lean();
          meeting.project.studentInfo = student;
        }
      }
    }

    res.json({ meetings, count: meetings.length });
  } catch (err) {
    next(err);
  }
};

export const deleteMeetingByStudent = async (req, res, next) => {
  try {
    const { id } = req.params;

    const meeting = await Meeting.findById(id).populate("project");
    if (!meeting) throw new AppError("NOT_FOUND", "Réunion introuvable", 404);

    if (meeting.project.student.toString() !== req.auth.userId) {
      throw new AppError(
        "FORBIDDEN",
        "Seul l'étudiant propriétaire peut supprimer la réunion",
        403,
      );
    }

    if (
      meeting.validatedByUniversity &&
      meeting.validatedByUniversity.status === "VALIDATED"
    ) {
      throw new AppError(
        "BAD_REQUEST",
        "Impossible de supprimer une réunion déjà validée",
        400,
      );
    }

    await meeting.deleteOne();

    await JournalEvent.create({
      project: meeting.project._id,
      type: "MEETING_DELETED_BY_STUDENT",
      payload: {
        meetingId: meeting._id,
        deletedBy: req.auth.userId,
      },
    });

    res.json({
      success: true,
      message: "Réunion supprimée avec succès",
      deletedMeetingId: meeting._id,
    });
  } catch (err) {
    next(err);
  }
};

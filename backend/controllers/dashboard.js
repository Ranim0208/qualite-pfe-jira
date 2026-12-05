import { Project } from "../models/project.js";
import { Sprint } from "../models/sprint.js";
import { UserStory } from "../models/userStory.js";
import Task from "../models/task.js";
import { Meeting } from "../models/meeting.js";
import { Report } from "../models/report.js";
import { JournalEvent } from "../models/JournalEvent.js";
import AppError from "../utils/AppError.js";

// ─────────────────────────────────────────────
// Dashboard global (selon le rôle)
// ─────────────────────────────────────────────
export const getDashboard = async (req, res, next) => {
  try {
    let filter = {};

    switch (req.auth.role) {
      case "student":
        filter = { student: req.auth.userId };
        break;
      case "supervisor":
        filter = { supervisor: req.auth.userId };
        break;
      case "company":
        filter = { company: req.auth.userId };
        break;
      case "admin":
        filter = {}; // Admin voit tout
        break;
      default:
        throw new AppError("FORBIDDEN", "Rôle non autorisé", 403);
    }

    const projects = await Project.find(filter)
      .sort("-createdAt")
      .populate("student", "name email")
      .populate("supervisor", "name email")
      .populate("company", "name");

    const dashboard = [];

    for (const project of projects) {
      const sprints = await Sprint.find({ project: project._id }).sort(
        "startDate",
      );

      const projectStats = await calculateProjectStats(project._id);

      const latestMeetings = await Meeting.find({ project: project._id })
        .sort("-date")
        .limit(3)
        .select("agenda date status")
        .populate("plannedBy", "name");

      const latestReports = await Report.find({ project: project._id })
        .sort("-createdAt")
        .limit(3)
        .select("title version createdAt")
        .populate("uploadedBy", "name");

      dashboard.push({
        projectId: project._id,
        title: project.title,
        description: project.description,
        student: project.student,
        supervisor: project.supervisor,
        company: project.company,
        stats: projectStats,
        sprintsCount: sprints.length,
        latestMeetings,
        latestReports,
      });
    }

    res.json({
      success: true,
      count: dashboard.length,
      dashboard,
    });
  } catch (err) {
    next(err);
  }
};

// ─────────────────────────────────────────────
// Helper : calculer les statistiques d'un projet
// ─────────────────────────────────────────────
const calculateProjectStats = async (projectId) => {
  const sprints = await Sprint.find({ project: projectId });
  const sprintIds = sprints.map((s) => s._id);

  const userStories = await UserStory.find({ sprint: { $in: sprintIds } });
  const userStoryIds = userStories.map((us) => us._id);

  const tasks = await Task.find({ userStory: { $in: userStoryIds } });

  const totalTasks = tasks.length;
  const doneTasks = tasks.filter((t) => t.status === "Done").length;
  const inProgressTasks = tasks.filter((t) => t.status === "InProgress").length;
  const todoTasks = tasks.filter((t) => t.status === "ToDo").length;
  const validatedTasks = tasks.filter((t) => t.validated).length;
  const pendingValidation = tasks.filter(
    (t) => t.status === "Done" && !t.validated,
  ).length;

  return {
    totalTasks,
    todoTasks,
    inProgressTasks,
    doneTasks,
    validatedTasks,
    pendingValidation,
    completionRate:
      totalTasks > 0 ? Math.round((doneTasks / totalTasks) * 100) : 0,
    validationRate:
      totalTasks > 0 ? Math.round((validatedTasks / totalTasks) * 100) : 0,
  };
};

// ─────────────────────────────────────────────
// Journal d'un projet
// ─────────────────────────────────────────────
export const getProjectJournal = async (req, res, next) => {
  try {
    const { projectId } = req.params;
    const { limit = 50, type } = req.query;

    const project = await Project.findById(projectId);
    if (!project) throw new AppError("NOT_FOUND", "Projet introuvable", 404);

    if (!hasProjectAccess(req.auth, project)) {
      throw new AppError("FORBIDDEN", "Accès non autorisé à ce projet", 403);
    }

    const filter = { project: projectId };
    if (type) filter.type = type;

    const events = await JournalEvent.find(filter)
      .sort("-createdAt")
      .limit(parseInt(limit));

    const enrichedEvents = events.map((event) => ({
      _id: event._id,
      type: event.type,
      date: event.createdAt,
      payload: event.payload,
      message: getEventMessage(event),
    }));

    res.json({
      success: true,
      projectId,
      count: enrichedEvents.length,
      events: enrichedEvents,
    });
  } catch (err) {
    next(err);
  }
};

// ─────────────────────────────────────────────
// Helper : formater le message d'un événement journal
// ─────────────────────────────────────────────
const getEventMessage = (event) => {
  const { type, payload } = event;

  const formatDate = (dateString) => {
    if (!dateString) return "date inconnue";
    return new Date(dateString).toLocaleDateString("fr-FR", {
      day: "2-digit",
      month: "2-digit",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  switch (type) {
    case "TASK_STATUS_CHANGE":
      return `📝 Tâche "${payload?.taskTitle || "Inconnue"}" : ${
        payload?.oldStatus || "Inconnu"
      } → ${payload?.newStatus || "Inconnu"}`;

    case "TASK_VALIDATION":
      const validStatus =
        payload?.validationStatus === "VALIDATED" || payload?.validated === true
          ? "validée ✅"
          : "invalidée ❌";
      return `✓ Tâche "${payload?.taskTitle || "Inconnue"}" ${validStatus}`;

    case "MEETING_CREATED":
      return `📅 Réunion planifiée (${formatDate(payload?.date)}) : "${
        payload?.agenda || "Sans agenda"
      }"`;

    case "MEETING_COMPLETED":
      return `✅ Réunion terminée : "${
        payload?.meetingTitle || payload?.agenda || "Sans titre"
      }"`;

    case "REPORT_UPLOADED":
      return `📄 Rapport "${payload?.reportTitle || "Sans titre"}" téléversé`;

    case "SPRINT_STATUS_CHANGE":
      return `🔄 Sprint "${payload?.sprintName || "Inconnu"}" : ${
        payload?.oldStatus || "Inconnu"
      } → ${payload?.newStatus || "Inconnu"}`;

    case "USERSTORY_STATUS_CHANGE":
      return `📋 User Story "${payload?.userStoryTitle || "Inconnue"}" : ${
        payload?.oldStatus || "Inconnu"
      } → ${payload?.newStatus || "Inconnu"}`;

    case "PROJECT_STATUS_CHANGE":
      return `🗂️ Projet "${payload?.projectName || "Inconnu"}" : ${
        payload?.oldStatus || "Inconnu"
      } → ${payload?.newStatus || "Inconnu"}`;

    default:
      return `📌 Événement : ${type}`;
  }
};

// ─────────────────────────────────────────────
// Progression globale d'un projet
// ─────────────────────────────────────────────
export const getProjectProgress = async (req, res, next) => {
  try {
    const { projectId } = req.params;

    const project = await Project.findById(projectId)
      .populate("student", "name email")
      .populate("supervisor", "name email")
      .populate("company", "name");

    if (!project) throw new AppError("NOT_FOUND", "Projet introuvable", 404);

    if (!hasProjectAccess(req.auth, project)) {
      throw new AppError("FORBIDDEN", "Accès non autorisé à ce projet", 403);
    }

    const sprints = await Sprint.find({ project: projectId });
    const sprintIds = sprints.map((s) => s._id);

    const userStories = await UserStory.find({ sprint: { $in: sprintIds } });
    const userStoryIds = userStories.map((us) => us._id);

    const tasks = await Task.find({ userStory: { $in: userStoryIds } });

    const totalTasks = tasks.length;
    const todoTasks = tasks.filter((t) => t.status === "ToDo").length;
    const inProgressTasks = tasks.filter(
      (t) => t.status === "InProgress",
    ).length;
    const standbyTasks = tasks.filter((t) => t.status === "Standby").length;
    const doneTasks = tasks.filter((t) => t.status === "Done").length;
    const validatedTasks = tasks.filter((t) => t.validated).length;
    const pendingValidation = tasks.filter(
      (t) => t.status === "Done" && !t.validated,
    ).length;

    const meetings = await Meeting.find({ project: projectId });
    const completedMeetings = meetings.filter(
      (m) => m.status === "COMPLETED",
    ).length;
    const plannedMeetings = meetings.filter(
      (m) => m.status === "PLANNED",
    ).length;

    const reports = await Report.find({ project: projectId }).sort(
      "-createdAt",
    );

    res.json({
      success: true,
      project: {
        _id: project._id,
        title: project.title,
        description: project.description,
        student: project.student,
        supervisor: project.supervisor,
        company: project.company,
      },
      progress: {
        tasks: {
          total: totalTasks,
          todo: todoTasks,
          inProgress: inProgressTasks,
          standby: standbyTasks,
          done: doneTasks,
          validated: validatedTasks,
          pendingValidation,
          completionRate:
            totalTasks > 0 ? Math.round((doneTasks / totalTasks) * 100) : 0,
          validationRate:
            totalTasks > 0
              ? Math.round((validatedTasks / totalTasks) * 100)
              : 0,
        },
        meetings: {
          total: meetings.length,
          completed: completedMeetings,
          planned: plannedMeetings,
        },
        reports: {
          total: reports.length,
          latest: reports.length > 0 ? reports[0] : null,
        },
        sprints: {
          total: sprints.length,
          userStories: userStories.length,
        },
      },
    });
  } catch (err) {
    next(err);
  }
};

// ─────────────────────────────────────────────
// Progression d'un sprint
// ─────────────────────────────────────────────
export const getSprintProgress = async (req, res, next) => {
  try {
    const { sprintId } = req.params;

    const sprint = await Sprint.findById(sprintId).populate("project");
    if (!sprint) throw new AppError("NOT_FOUND", "Sprint introuvable", 404);

    if (!hasProjectAccess(req.auth, sprint.project)) {
      throw new AppError("FORBIDDEN", "Accès non autorisé à ce sprint", 403);
    }

    const userStories = await UserStory.find({ sprint: sprintId });
    const userStoryIds = userStories.map((us) => us._id);

    const tasks = await Task.find({ userStory: { $in: userStoryIds } });

    const totalTasks = tasks.length;
    const todoTasks = tasks.filter((t) => t.status === "ToDo").length;
    const inProgressTasks = tasks.filter(
      (t) => t.status === "InProgress",
    ).length;
    const doneTasks = tasks.filter((t) => t.status === "Done").length;
    const validatedTasks = tasks.filter((t) => t.validated).length;
    const pendingValidation = tasks.filter(
      (t) => t.status === "Done" && !t.validated,
    ).length;

    res.json({
      success: true,
      sprint: {
        _id: sprint._id,
        name: sprint.name,
        goal: sprint.goal,
        startDate: sprint.startDate,
        endDate: sprint.endDate,
        project: {
          _id: sprint.project._id,
          title: sprint.project.title,
        },
      },
      progress: {
        totalTasks,
        todoTasks,
        inProgressTasks,
        doneTasks,
        validatedTasks,
        pendingValidation,
        completionRate:
          totalTasks > 0 ? Math.round((doneTasks / totalTasks) * 100) : 0,
        validationRate:
          totalTasks > 0 ? Math.round((validatedTasks / totalTasks) * 100) : 0,
        userStoriesCount: userStories.length,
      },
    });
  } catch (err) {
    next(err);
  }
};

// ─────────────────────────────────────────────
// Helper : vérifier l'accès à un projet selon le rôle
// ─────────────────────────────────────────────
const hasProjectAccess = (auth, project) => {
  if (auth.role === "admin") return true;

  const projectObj = project.toObject ? project.toObject() : project;

  if (
    auth.role === "student" &&
    projectObj.student.toString() === auth.userId
  ) {
    return true;
  }
  if (
    auth.role === "supervisor" &&
    projectObj.supervisor.toString() === auth.userId
  ) {
    return true;
  }
  if (
    auth.role === "company" &&
    projectObj.company.toString() === auth.userId
  ) {
    return true;
  }

  return false;
};

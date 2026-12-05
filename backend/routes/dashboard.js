import express from "express";
import {
  getDashboard,
  getProjectJournal,
  getProjectProgress,
  getSprintProgress,
} from "../controllers/dashboard.js";
import { loggedMiddleware, permit } from "../middlewares/auth.js";

const router = express.Router();

/**
 * @swagger
 * tags:
 *   name: Dashboard
 *   description: Statistiques et rapports
 */

/**
 * @swagger
 * /api/dashboard:
 *   get:
 *     summary: Obtenir le dashboard global avec tous les projets
 *     tags: [Dashboard]
 *     security: [{ bearerAuth: [] }]
 *     responses:
 *       200:
 *         description: Dashboard avec statistiques de tous les projets
 */
router.get(
  "/",
  loggedMiddleware,
  permit(["student", "company", "supervisor"]),
  getDashboard
);

/**
 * @swagger
 * /api/dashboard/journal/{projectId}:
 *   get:
 *     summary: Obtenir le journal chronologique d'un projet
 *     tags: [Dashboard]
 *     parameters:
 *       - in: path
 *         name: projectId
 *         required: true
 *         schema:
 *           type: string
 *       - in: query
 *         name: limit
 *         schema:
 *           type: integer
 *           default: 50
 *       - in: query
 *         name: type
 *         schema:
 *           type: string
 *           enum: [TASK_VALIDATION, TASK_STATUS_CHANGE, MEETING_COMPLETED, REPORT_UPLOADED, REPORT_GENERATED]
 *     security: [{ bearerAuth: [] }]
 *     responses:
 *       200:
 *         description: Journal chronologique du projet
 */
router.get(
  "/journal/:projectId",
  loggedMiddleware,
  permit(["student", "company", "supervisor", "admin"]),
  getProjectJournal
);

/**
 * @swagger
 * /api/dashboard/progress/project/{projectId}:
 *   get:
 *     summary: Obtenir les statistiques d'avancement d'un projet
 *     tags: [Dashboard]
 *     parameters:
 *       - in: path
 *         name: projectId
 *         required: true
 *         schema:
 *           type: string
 *     security: [{ bearerAuth: [] }]
 *     responses:
 *       200:
 *         description: Statistiques d'avancement du projet
 */
router.get(
  "/progress/project/:projectId",
  loggedMiddleware,
  permit(["student", "company", "supervisor", "admin"]),
  getProjectProgress
);

/**
 * @swagger
 * /api/dashboard/progress/sprint/{sprintId}:
 *   get:
 *     summary: Obtenir les statistiques d'avancement d'un sprint
 *     tags: [Dashboard]
 *     parameters:
 *       - in: path
 *         name: sprintId
 *         required: true
 *         schema:
 *           type: string
 *     security: [{ bearerAuth: [] }]
 *     responses:
 *       200:
 *         description: Statistiques d'avancement du sprint
 */
router.get(
  "/progress/sprint/:sprintId",
  loggedMiddleware,
  permit(["student", "company", "supervisor", "admin"]),
  getSprintProgress
);

export default router;

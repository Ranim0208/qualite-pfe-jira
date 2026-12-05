import express from "express";
import {
  createTask,
  getTasksByUserStory,
  getTaskHistory,
  updateTask,
  deleteTask,
} from "../controllers/task.js";
import { loggedMiddleware, permit } from "../middlewares/auth.js";

const router = express.Router();

/**
 * @swagger
 * tags:
 *   name: Tasks
 *   description: Gestion des tâches
 *
 * components:
 *   schemas:
 *     Task:
 *       type: object
 *       properties:
 *         _id:
 *           type: string
 *           readOnly: true
 *         userstory:
 *           type: string
 *           description: ID de la user story
 *         title:
 *           type: string
 *           example: "Créer la page Login"
 *         description:
 *           type: string
 *           example: "Développer l’interface + validation"
 *         status:
 *           type: string
 *           enum: [ToDo, InProgress, Standby, Done]
 *           example: "ToDo"
 *         validated:
 *           type: boolean
 *           example: false
 *         createdAt:
 *           type: string
 *           format: date-time
 *           readOnly: true
 *         updatedAt:
 *           type: string
 *           format: date-time
 *           readOnly: true
 *       required:
 *         - name
 *         - status
 *
 *     TaskHistory:
 *       type: object
 *       properties:
 *         oldStatus:
 *           type: string
 *           example: "ToDo"
 *         newStatus:
 *           type: string
 *           example: "InProgress"
 *         date:
 *           type: string
 *           format: date-time
 *
 *
 * /api/tasks/{userstoryId}:
 *   post:
 *     summary: Créer une tâche
 *     tags: [Tasks]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: userstoryId
 *         required: true
 *         schema:
 *           type: string
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               title:
 *                 type: string
 *                 example: "Créer page Login"
 *               description:
 *                 type: string
 *                 example: "Interface + validation"
 *               status:
 *                 type: string
 *                 example: "ToDo"
 *     responses:
 *       201:
 *         description: Tâche créée
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Task'
 *
 *
 * /api/tasks/{userstoryId}/tasks:
 *   get:
 *     summary: Obtenir toutes les tâches d’une user story
 *     tags: [Tasks]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: userstoryId
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Liste des tâches
 *         content:
 *           application/json:
 *             schema:
 *               type: array
 *               items:
 *                 $ref: '#/components/schemas/Task'
 *
 *
 * /api/tasks/{userstoryId}/{taskId}:
 *   patch:
 *     summary: Modifier une tâche (étudiant/admin)
 *     tags: [Tasks]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: userstoryId
 *         required: true
 *         schema:
 *           type: string
 *       - in: path
 *         name: taskId
 *         required: true
 *         schema:
 *           type: string
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               name:
 *                 type: string
 *                 example: "Task modifiée"
 *               description:
 *                 type: string
 *                 example: "Nouvelle description"
 *               status:
 *                 type: string
 *                 example: "InProgress"
 *     responses:
 *       200:
 *         description: Tâche mise à jour
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Task'
 *
 *
 *   delete:
 *     summary: Supprimer une tâche (company/admin)
 *     tags: [Tasks]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: userstoryId
 *         required: true
 *         schema:
 *           type: string
 *       - in: path
 *         name: taskId
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Tâche supprimée
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message:
 *                   type: string
 *                   example: "Task supprimée"
 *
 *
 * /api/tasks/{userstoryId}/{taskId}/validate:
 *   patch:
 *     summary: Valider / invalider une tâche (company/admin)
 *     tags: [Tasks]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: userstoryId
 *         required: true
 *         schema:
 *           type: string
 *       - in: path
 *         name: taskId
 *         required: true
 *         schema:
 *           type: string
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               validated:
 *                 type: boolean
 *                 example: true
 *     responses:
 *       200:
 *         description: Validation mise à jour
 *
 *
 * /api/tasks/{userstoryId}/{taskId}/history:
 *   get:
 *     summary: Obtenir l’historique d’une tâche
 *     tags: [Tasks]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: userstoryId
 *         required: true
 *         schema:
 *           type: string
 *       - in: path
 *         name: taskId
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Historique des changements
 *         content:
 *           application/json:
 *             schema:
 *               type: array
 *               items:
 *                 $ref: '#/components/schemas/TaskHistory'
 */

// 🔹 ROUTES IMPLEMENTATION

// History
router.get(
  "/:userstoryId/:taskId/history",
  loggedMiddleware,
  permit(["student", "company", "supervisor", "admin"]),
  getTaskHistory
);

// Update
router.patch(
  "/:userstoryId/:taskId",
  loggedMiddleware,
  permit(["student", "admin"]),
  updateTask
);

// Delete
router.delete(
  "/:userstoryId/:taskId",
  loggedMiddleware,
  permit(["company", "admin", "student"]),
  deleteTask
);

// List tasks
router.get(
  "/:userstoryId/tasks",
  loggedMiddleware,
  permit(["student", "company", "supervisor", "admin"]),
  getTasksByUserStory
);

// Create task
router.post(
  "/:userstoryId",
  loggedMiddleware,
  permit(["student", "admin"]),
  createTask
);

export default router;

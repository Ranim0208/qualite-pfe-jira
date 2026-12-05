//
import express from "express";
import {
  createValidation,
  listValidationsForTask,
  listAllValidations,
  getValidationById,
  deleteValidation,
  getValidationStats,
} from "../controllers/validationController.js";
import { loggedMiddleware, permit } from "../middlewares/auth.js";

const router = express.Router();

/**
 * @swagger
 * tags:
 *   name: Validations
 *   description: Gestion des validations des tâches
 */

/**
 * @swagger
 * /api/validation/task/{taskId}:
 *   post:
 *     summary: Créer une validation pour une tâche (encadrants uniquement)
 *     tags: [Validations]
 *     parameters:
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
 *             required:
 *               - status
 *             properties:
 *               status:
 *                 type: string
 *                 enum: [VALIDATED, REJECTED]
 *               meeting:
 *                 type: string
 *                 description: ID de la réunion (null = hors réunion)
 *               note:
 *                 type: string
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       201:
 *         description: Validation créée avec succès
 *       400:
 *         description: Tâche pas en statut Done
 *       403:
 *         description: Accès refusé
 *       404:
 *         description: Tâche introuvable
 */
router.post(
  "/task/:taskId",
  loggedMiddleware,
  permit(["company", "supervisor", "admin"]),
  createValidation
);

/**
 * @swagger
 * /api/validation/task/{taskId}:
 *   get:
 *     summary: Lister toutes les validations d'une tâche
 *     tags: [Validations]
 *     parameters:
 *       - in: path
 *         name: taskId
 *         required: true
 *         schema:
 *           type: string
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Liste des validations
 *       404:
 *         description: Tâche introuvable
 */
router.get(
  "/task/:taskId",
  loggedMiddleware,
  permit(["student", "company", "supervisor", "admin"]),
  listValidationsForTask
);

/**
 * @swagger
 * /api/validation:
 *   get:
 *     summary: Lister toutes les validations (avec filtres optionnels)
 *     tags: [Validations]
 *     parameters:
 *       - in: query
 *         name: status
 *         schema:
 *           type: string
 *           enum: [VALIDATED, REJECTED]
 *       - in: query
 *         name: authorId
 *         schema:
 *           type: string
 *       - in: query
 *         name: meetingId
 *         schema:
 *           type: string
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Liste des validations filtrées
 */
router.get(
  "/",
  loggedMiddleware,
  permit(["student", "company", "supervisor", "admin"]),
  listAllValidations
);

/**
 * @swagger
 * /api/validation/{id}:
 *   get:
 *     summary: Obtenir une validation par ID
 *     tags: [Validations]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Détails de la validation
 *       404:
 *         description: Validation introuvable
 */
router.get(
  "/:id",
  loggedMiddleware,
  permit(["student", "company", "supervisor", "admin"]),
  getValidationById
);

/**
 * @swagger
 * /api/validation/{id}:
 *   delete:
 *     summary: Supprimer une validation (admin seulement)
 *     tags: [Validations]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Validation supprimée
 *       403:
 *         description: Accès refusé
 *       404:
 *         description: Validation introuvable
 */
router.delete("/:id", loggedMiddleware, permit(["admin"]), deleteValidation);

/**
 * @swagger
 * /api/validation/stats/project/{projectId}:
 *   get:
 *     summary: Obtenir les statistiques de validation pour un projet
 *     tags: [Validations]
 *     parameters:
 *       - in: path
 *         name: projectId
 *         required: true
 *         schema:
 *           type: string
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Statistiques de validation
 */
router.get(
  "/stats/project/:projectId",
  loggedMiddleware,
  permit(["student", "company", "supervisor", "admin"]),
  getValidationStats
);
export default router;

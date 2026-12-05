import express from "express";
import {
  createSprint,
  listSprints,
  updateSprint,
  deleteSprint,
} from "../controllers/sprint.js";
import { loggedMiddleware, permit } from "../middlewares/auth.js";

const router = express.Router();

router.post("/:projectId", loggedMiddleware, permit(["student"]), createSprint);
router.get(
  "/:projectId",
  loggedMiddleware,
  permit(["student", "supervisor", "company"]),
  listSprints,
);
router.put("/id/:id", loggedMiddleware, permit(["student"]), updateSprint);
router.delete("/id/:id", loggedMiddleware, permit(["student"]), deleteSprint);

/**
 * @swagger
 * tags:
 *   name: Sprint
 *   description: Gestion des sprints
 *
 * components:
 *   schemas:
 *     Sprint:
 *       type: object
 *       properties:
 *         _id:
 *           type: string
 *           readOnly: true
 *           description: ID du sprint généré automatiquement
 *         project:
 *           type: string
 *           description: ID du projet auquel appartient le sprint
 *           example: "64f123abcd567ef890"
 *         name:
 *           type: string
 *           description: Nom du sprint
 *           example: "Sprint 1"
 *         goal:
 *           type: string
 *           description: Objectif du sprint
 *           example: "Implémenter l'authentification"
 *         startDate:
 *           type: string
 *           format: date
 *           description: Date de début du sprint
 *           example: "2025-11-23"
 *         endDate:
 *           type: string
 *           format: date
 *           description: Date de fin du sprint
 *           example: "2025-12-05"
 *         createdAt:
 *           type: string
 *           format: date-time
 *           readOnly: true
 *           description: Date de création du sprint
 *         updatedAt:
 *           type: string
 *           format: date-time
 *           readOnly: true
 *           description: Date de dernière mise à jour du sprint
 *       required:
 *         - project
 *         - name
 *
 * /api/sprints/{projectId}:
 *   post:
 *     summary: Créer un sprint pour un projet
 *     tags: [Sprint]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: projectId
 *         required: true
 *         schema:
 *           type: string
 *         description: ID du projet parent
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               name:
 *                 type: string
 *                 example: "Sprint 1"
 *               goal:
 *                 type: string
 *                 example: "Implémenter l'authentification"
 *               startDate:
 *                 type: string
 *                 format: date
 *                 example: "2025-11-23"
 *               endDate:
 *                 type: string
 *                 format: date
 *                 example: "2025-12-05"
 *     responses:
 *       201:
 *         description: Sprint créé avec succès
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Sprint'
 *
 *   get:
 *     summary: Lister tous les sprints d’un projet
 *     tags: [Sprint]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: projectId
 *         required: true
 *         schema:
 *           type: string
 *         description: ID du projet
 *     responses:
 *       200:
 *         description: Liste des sprints
 *         content:
 *           application/json:
 *             schema:
 *               type: array
 *               items:
 *                 $ref: '#/components/schemas/Sprint'
 *
 * /api/sprints/id/{id}:
 *   put:
 *     summary: Modifier un sprint
 *     tags: [Sprint]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: ID du sprint à modifier
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               name:
 *                 type: string
 *                 example: "Sprint 1 modifié"
 *               goal:
 *                 type: string
 *                 example: "Nouvel objectif"
 *               startDate:
 *                 type: string
 *                 format: date
 *                 example: "2025-11-24"
 *               endDate:
 *                 type: string
 *                 format: date
 *                 example: "2025-12-06"
 *     responses:
 *       200:
 *         description: Sprint mis à jour
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Sprint'
 *       403:
 *         description: Non autorisé
 *       404:
 *         description: Sprint introuvable
 *
 *   delete:
 *     summary: Supprimer un sprint
 *     tags: [Sprint]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: ID du sprint à supprimer
 *     responses:
 *       200:
 *         description: Sprint supprimé
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message:
 *                   type: string
 *                   example: "Sprint supprimé"
 *       403:
 *         description: Non autorisé
 *       404:
 *         description: Sprint introuvable
 */

export default router;

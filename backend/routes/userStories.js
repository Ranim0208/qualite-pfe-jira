import express from "express";
import {
  createUserStory,
  listUserStories,
  updateUserStory,
  deleteUserStory,
} from "../controllers/userStory.js";

import { loggedMiddleware, permit } from "../middlewares/auth.js";

const router = express.Router();

// -----------------------------
// ROUTES API
// -----------------------------

// Create User Story (sprintId dans l’URL)
router.post(
  "/:sprintId",
  loggedMiddleware,
  permit(["student"]),
  createUserStory,
);

// List User Stories for a sprint
router.get(
  "/:sprintId",
  loggedMiddleware,
  permit(["student", "supervisor", "company"]),
  listUserStories,
);

// Update User Story (id dans l’URL)
router.put("/id/:id", loggedMiddleware, permit(["student"]), updateUserStory);

// Delete User Story (id dans l’URL)
router.delete(
  "/id/:id",
  loggedMiddleware,
  permit(["student"]),
  deleteUserStory,
);

// -----------------------------
// SWAGGER DOCS
// -----------------------------

/**
 * @swagger
 * components:
 *   schemas:
 *     UserStoryInput:
 *       type: object
 *       required:
 *         - title
 *         - description
 *       properties:
 *         title:
 *           type: string
 *           example: "US001 - Ajouter login"
 *         description:
 *           type: string
 *           example: "En tant qu'utilisateur, je veux me connecter"
 *         status:
 *           type: string
 *           enum: ["todo", "in-progress", "done"]
 *           example: "todo"
 *
 *   securitySchemes:
 *     bearerAuth:
 *       type: http
 *       scheme: bearer
 *       bearerFormat: JWT
 */

/**
 * @swagger
 * tags:
 *   name: UserStory
 *   description: Gestion des User Stories
 */

/**
 * @swagger
 * /api/userStories/{sprintId}:
 *   post:
 *     summary: Créer une User Story pour un sprint
 *     tags: [UserStory]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: sprintId
 *         schema:
 *           type: string
 *         required: true
 *         description: ID du sprint
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/UserStoryInput'
 *     responses:
 *       201:
 *         description: User Story créée
 *
 *   get:
 *     summary: Lister les User Stories d’un sprint
 *     tags: [UserStory]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: sprintId
 *         schema:
 *           type: string
 *         required: true
 *         description: ID du sprint
 *     responses:
 *       200:
 *         description: Liste des User Stories
 */

/**
 * @swagger
 * /api/userStories/id/{id}:
 *   put:
 *     summary: Modifier une User Story
 *     tags: [UserStory]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         schema:
 *           type: string
 *         required: true
 *         description: ID de la User Story
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/UserStoryInput'
 *     responses:
 *       200:
 *         description: User Story modifiée
 *
 *   delete:
 *     summary: Supprimer une User Story
 *     tags: [UserStory]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         schema:
 *           type: string
 *         required: true
 *         description: ID de la User Story
 *     responses:
 *       200:
 *         description: User Story supprimée
 */

export default router;

import express from "express";
import {
  createProject,
  listMyProjects,
  getProject,
  updateProject,
  listSupervisorProjects,
  listCompanyProjects,
  deleteProject,
} from "../controllers/project.js";
import { loggedMiddleware, permit } from "../middlewares/auth.js";

const router = express.Router();

// routes/project.js

router.post("/", loggedMiddleware, permit(["student"]), createProject);
router.get("/", loggedMiddleware, permit(["student"]), listMyProjects);
router.get(
  "/supervisor",
  loggedMiddleware,
  permit(["supervisor"]),
  listSupervisorProjects,
);
router.get(
  "/company",
  loggedMiddleware,
  permit(["company"]),
  listCompanyProjects,
);
router.get("/:id", loggedMiddleware, permit(["student"]), getProject);
router.put("/:id", loggedMiddleware, permit(["student"]), updateProject);
router.delete("/:id", loggedMiddleware, permit(["student"]), deleteProject);

/**
 * @swagger
 * tags:
 *   name: Project
 *   description: Gestion des projets étudiants
 */

/**
 * @swagger
 * components:
 *   schemas:
 *     Project:
 *       type: object
 *       properties:
 *         _id:
 *           type: string
 *           readOnly: true
 *         title:
 *           type: string
 *           example: "Simulation de trajet étudiant"
 *         description:
 *           type: string
 *           example: "Projet de simulation avec optimisation du temps de trajet."
 *         student:
 *           type: string
 *           description: ID de l'étudiant propriétaire
 *           example: "6741a84fd1e8bbf2cde21a45"
 *         supervisor:
 *           type: string
 *           description: ID du superviseur
 *           example: "6741a84fd1e8bbf2cde21b12"
 *         company:
 *           type: string
 *           description: ID de l'entreprise
 *           example: "6741a84fd1e8bbf2cde21c34"
 *         createdAt:
 *           type: string
 *           format: date-time
 *           readOnly: true
 *         updatedAt:
 *           type: string
 *           format: date-time
 *           readOnly: true
 *       required:
 *         - title
 *         - student
 *         - supervisor
 *         - company
 */

/**
 * @swagger
 * /api/projects:
 *   post:
 *     summary: Créer un projet
 *     tags: [Project]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               title:
 *                 type: string
 *                 example: "Nouveau projet"
 *               description:
 *                 type: string
 *                 example: "Description du projet"
 *               supervisor:
 *                 type: string
 *                 example: "6741a84fd1e8bbf2cde21b12"
 *               company:
 *                 type: string
 *                 example: "6741a84fd1e8bbf2cde21c34"
 *             required:
 *               - title
 *               - supervisor
 *               - company
 *     responses:
 *       201:
 *         description: Projet créé
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Project'
 *
 *   get:
 *     summary: Lister mes projets
 *     tags: [Project]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Liste des projets de l'utilisateur
 *         content:
 *           application/json:
 *             schema:
 *               type: array
 *               items:
 *                 $ref: '#/components/schemas/Project'
 */

/**
 * @swagger
 * /api/projects/{id}:
 *   get:
 *     summary: Obtenir un projet par ID
 *     tags: [Project]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Projet trouvé
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Project'
 *       404:
 *         description: Projet introuvable
 *
 *   put:
 *     summary: Modifier un projet
 *     tags: [Project]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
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
 *                 example: "Titre mis à jour"
 *               description:
 *                 type: string
 *                 example: "Nouvelle description"
 *               supervisor:
 *                 type: string
 *                 example: "6741a84fd1e8bbf2cde21b12"
 *               company:
 *                 type: string
 *                 example: "6741a84fd1e8bbf2cde21c34"
 *     responses:
 *       200:
 *         description: Projet mis à jour
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Project'
 *       403:
 *         description: Non autorisé
 *       404:
 *         description: Projet introuvable
 *
 *   delete:
 *     summary: Supprimer un projet
 *     tags: [Project]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Projet supprimé
 *       403:
 *         description: Non autorisé
 *       404:
 *         description: Projet introuvable
 */

export default router;

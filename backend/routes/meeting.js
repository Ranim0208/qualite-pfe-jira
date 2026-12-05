import express from "express";
import {
  createMeeting,
  completeMeeting,
  validateMeetingContent,
  listMeetings,
  getMeeting,
  deleteMeeting,
  updateMeeting,
  updateMeetingStatus,
  getMyMeetings,
  deleteMeetingByStudent,
} from "../controllers/meetingController.js";

import { loggedMiddleware, permit } from "../middlewares/auth.js";

const router = express.Router();

/* ================== SWAGGER DOC ================== */

/**
 * @swagger
 * tags:
 *   name: Meetings
 *   description: Gestion des réunions (planification, compte-rendu, validation)
 */

/**
 * @swagger
 * components:
 *   schemas:
 *     Meeting:
 *       type: object
 *       properties:
 *         _id:
 *           type: string
 *         project:
 *           type: string
 *         plannedBy:
 *           type: string
 *         date:
 *           type: string
 *           format: date-time
 *         agenda:
 *           type: string
 *         content:
 *           type: string
 *         referencedUserStory:
 *           type: string
 *         referencedTask:
 *           type: string
 *         referencedReportVersion:
 *           type: string
 *         validatedByUniversity:
 *           type: object
 *           properties:
 *             by:
 *               type: string
 *             date:
 *               type: string
 *               format: date-time
 *             status:
 *               type: string
 *               enum: [PENDING, VALIDATED, REJECTED]
 *             note:
 *               type: string
 *         status:
 *           type: string
 *           enum: [PLANNED, COMPLETED]
 *         createdAt:
 *           type: string
 *           format: date-time
 *         updatedAt:
 *           type: string
 *           format: date-time
 */

/* ---------- CREATE MEETING ---------- */
/**
 * @swagger
 * /api/meetings:
 *   post:
 *     summary: Créer une réunion (étudiant)
 *     tags: [Meetings]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               project:
 *                 type: string
 *               date:
 *                 type: string
 *                 format: date-time
 *               agenda:
 *                 type: string
 *               referencedUserStory:
 *                 type: string
 *               referencedTask:
 *                 type: string
 *               referencedReportVersion:
 *                 type: string
 *             required:
 *               - project
 *               - date
 *               - agenda
 *     responses:
 *       201:
 *         description: Réunion créée
 *       400:
 *         description: ID ou body invalide
 *       401:
 *         description: Non authentifié
 *       403:
 *         description: Seul l'étudiant propriétaire peut planifier une réunion
 *       404:
 *         description: Projet introuvable
 *       500:
 *         description: Erreur serveur
 */
router.post("/", loggedMiddleware, permit(["student"]), createMeeting);

/* ---------- COMPLETE MEETING ---------- */
/**
 * @swagger
 * /api/meetings/{id}/complete:
 *   patch:
 *     summary: Compléter une réunion (étudiant)
 *     tags: [Meetings]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     requestBody:
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               content:
 *                 type: string
 *     responses:
 *       200:
 *         description: Réunion complétée
 *       400:
 *         description: ID ou contenu invalide
 *       401:
 *         description: Non authentifié
 *       403:
 *         description: Action interdite
 *       404:
 *         description: Réunion introuvable
 *       500:
 *         description: Erreur serveur
 */
router.patch(
  "/:id/complete",
  loggedMiddleware,
  permit(["student"]),
  completeMeeting
);

/* ---------- VALIDATE MEETING CONTENT ---------- */
/**
 * @swagger
 * /api/meetings/{id}/validate:
 *   post:
 *     summary: Valider le contenu de la réunion (supervisor)
 *     tags: [Meetings]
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
 *               status:
 *                 type: string
 *                 enum: [VALIDATED, REJECTED]
 *               note:
 *                 type: string
 *     responses:
 *       200:
 *         description: Réunion validée
 *       400:
 *         description: ID ou statut invalide
 *       401:
 *         description: Non authentifié
 *       403:
 *         description: Action interdite (seul le superviseur)
 *       404:
 *         description: Réunion introuvable
 *       500:
 *         description: Erreur serveur
 */
router.post(
  "/:id/validate",
  loggedMiddleware,
  permit(["supervisor"]),
  validateMeetingContent
);

/* ---------- LIST MEETINGS BY PROJECT ---------- */
/**
 * @swagger
 * /api/meetings/project/{projectId}:
 *   get:
 *     summary: Lister les réunions d'un projet
 *     tags: [Meetings]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: projectId
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Liste des réunions
 *       400:
 *         description: ID projet invalide
 *       401:
 *         description: Non authentifié
 *       404:
 *         description: Projet introuvable
 *       500:
 *         description: Erreur serveur
 */
router.get("/project/:projectId", loggedMiddleware, listMeetings);

/* ---------- GET ONE MEETING / DELETE ---------- */
/**
 * @swagger
 * /api/meetings/{id}:
 *   get:
 *     summary: Récupérer une réunion
 *     tags: [Meetings]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *     responses:
 *       200:
 *         description: Réunion récupérée
 *       400:
 *         description: ID invalide
 *       401:
 *         description: Non authentifié
 *       403:
 *         description: Action interdite
 *       404:
 *         description: Réunion introuvable
 *       500:
 *         description: Erreur serveur
 *
 *   delete:
 *     summary: Supprimer une réunion
 *     tags: [Meetings]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *     responses:
 *       200:
 *         description: Réunion supprimée
 *       400:
 *         description: ID invalide
 *       401:
 *         description: Non authentifié
 *       403:
 *         description: Action interdite (non propriétaire)
 *       404:
 *         description: Réunion introuvable
 *       500:
 *         description: Erreur serveur
 */
router.get("/:id", loggedMiddleware, getMeeting);
router.delete("/:id", loggedMiddleware, deleteMeeting);

/* ---------- UPDATE MEETING ---------- */
/**
 * @swagger
 * /api/meetings/{id}:
 *   patch:
 *     summary: Modifier certains champs d'une réunion
 *     tags: [Meetings]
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
 *               agenda:
 *                 type: string
 *               date:
 *                 type: string
 *               referencedUserStory:
 *                 type: string
 *               referencedTask:
 *                 type: string
 *               referencedReportVersion:
 *                 type: string
 *     responses:
 *       200:
 *         description: Réunion mise à jour
 *       404:
 *         description: Réunion introuvable
 */
router.patch(
  "/:id",
  loggedMiddleware,
  permit(["student", "admin"]),
  updateMeeting
);

//* ---------- UPDATE STATUS ---------- */
/**
 * @swagger
 * /api/meetings/{id}/status:
 *   patch:
 *     summary: Modifier le statut d'une réunion
 *     tags: [Meetings]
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
 *               status:
 *                 type: string
 *                 enum: [PLANNED, COMPLETED]
 *     responses:
 *       200:
 *         description: Statut mis à jour
 *       400:
 *         description: ID ou statut invalide
 *       401:
 *         description: Non authentifié
 *       403:
 *         description: Action interdite
 *       404:
 *         description: Réunion introuvable
 *       500:
 *         description: Erreur serveur
 */
router.patch(
  "/:id/status",
  loggedMiddleware,
  permit(["supervisor", "admin", "student"]),
  updateMeetingStatus
);

/* ---------- GET MY MEETINGS ---------- */
/**
 * @swagger
 * /api/meetings:
 *   get:
 *     summary: Récupérer les réunions de l'utilisateur
 *     tags: [Meetings]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Liste des réunions liées à l'utilisateur
 *       401:
 *         description: Non authentifié
 *       403:
 *         description: Action interdite
 *       500:
 *         description: Erreur serveur
 */
router.get(
  "/",
  loggedMiddleware,
  permit(["student", "supervisor", "admin"]),
  getMyMeetings
);

/* ---------- DELETE MEETING BY STUDENT ---------- */
/**
 * @swagger
 * /api/meetings/student/{id}:
 *   delete:
 *     summary: Supprimer sa propre réunion (étudiant)
 *     tags: [Meetings]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *     responses:
 *       200:
 *         description: Réunion supprimée par l'étudiant
 *       400:
 *         description: ID invalide
 *       401:
 *         description: Non authentifié
 *       403:
 *         description: Action interdite (non propriétaire)
 *       404:
 *         description: Réunion introuvable
 *       500:
 *         description: Erreur serveur
 */
router.delete(
  "/student/:id",
  loggedMiddleware,
  permit(["student"]),
  deleteMeetingByStudent
);

export default router;

import express from "express";
import { uploadPDF } from "../utils/multer.js";

import {
  uploadReport,
  generateSprintReport,
  generateGlobalReport,
  listReportVersions,
  listProjectReports,
  updateReport,
  deleteReport,
  downloadReportForSupervisor,
} from "../controllers/reports.js";

import { loggedMiddleware, permit } from "../middlewares/auth.js";

const router = express.Router();

router.post(
  "/upload/:projectId",
  loggedMiddleware,
  permit(["student"]),
  uploadPDF.single("file"),
  uploadReport,
);
router.post(
  "/upload/:projectId/:sprintId",
  loggedMiddleware,
  permit(["student"]),
  uploadPDF.single("file"),
  uploadReport,
);

router.get(
  "/generate/sprint/:sprintId",
  loggedMiddleware,
  permit(["student", "supervisor", "company", "admin"]),
  generateSprintReport,
);
router.get(
  "/generate/global/:projectId",
  loggedMiddleware,
  permit(["student", "supervisor", "company", "admin"]),
  generateGlobalReport,
);

router.get(
  "/project/:projectId",
  loggedMiddleware,
  permit(["student", "supervisor", "company", "admin"]),
  listProjectReports,
);

router.get(
  "/project/:projectId/sprint/:sprintId",
  loggedMiddleware,
  permit(["student", "supervisor", "company", "admin"]),
  listProjectReports,
);

router.get(
  "/versions/:reportId",
  loggedMiddleware,
  permit(["student", "supervisor", "company", "admin"]),
  listReportVersions,
);
router.get(
  "/download/:reportId",
  loggedMiddleware,
  permit(["supervisor", "company", "admin", "student"]),
  downloadReportForSupervisor,
);

// Mise à jour et suppression
router.put("/:reportId", loggedMiddleware, permit(["student"]), updateReport);
router.delete(
  "/:reportId",
  loggedMiddleware,
  permit(["student"]),
  deleteReport,
);

export default router;

/**
 * @swagger
 * tags:
 *   name: Reports
 *   description: Gestion des rapports étudiants, sprint et projet
 */

/**
 * @swagger
 * /api/reports/upload/{projectId}/{sprintId}:
 *   post:
 *     summary: Upload d'un rapport par l'étudiant
 *     tags: [Reports]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: projectId
 *         required: true
 *         schema: { type: string }
 *       - in: path
 *         name: sprintId
 *         required: false
 *         schema: { type: string }
 *     requestBody:
 *       required: true
 *       content:
 *         multipart/form-data:
 *           schema:
 *             type: object
 *             properties:
 *               title: { type: string }
 *               notes: { type: string }
 *               file:
 *                 type: string
 *                 format: binary
 *     responses:
 *       201:
 *         description: Rapport uploadé
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Report'
 */

/**
 * @swagger
 * /api/reports/generate/sprint/{sprintId}:
 *   post:
 *     summary: Retourner les données du sprint pour générer un rapport
 *     tags: [Reports]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: sprintId
 *         required: true
 *         schema: { type: string }
 *     responses:
 *       200:
 *         description: Données du rapport
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Report'
 */

/**
 * @swagger
 * /api/reports/generate/global/{projectId}:
 *   post:
 *     summary: Générer un rapport global du projet
 *     tags: [Reports]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: projectId
 *         required: true
 *         schema: { type: string }
 *     responses:
 *       201:
 *         description: Rapport global généré
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Report'
 */

/**
 * @swagger
 * /api/reports/project/{projectId}:
 *   get:
 *     summary: Lister tous les rapports d'un projet
 *     tags: [Reports]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: projectId
 *         required: true
 *         schema: { type: string }
 *     responses:
 *       200:
 *         description: Liste des rapports du projet
 *         content:
 *           application/json:
 *             schema:
 *               type: array
 *               items:
 *                 $ref: '#/components/schemas/Report'
 */

/**
 * @swagger
 * /api/reports/project/{projectId}/sprint/{sprintId}:
 *   get:
 *     summary: Lister tous les rapports d'un projet pour un sprint spécifique
 *     tags: [Reports]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: projectId
 *         required: true
 *         schema: { type: string }
 *       - in: path
 *         name: sprintId
 *         required: true
 *         schema: { type: string }
 *     responses:
 *       200:
 *         description: Liste des rapports du sprint
 *         content:
 *           application/json:
 *             schema:
 *               type: array
 *               items:
 *                 $ref: '#/components/schemas/Report'
 */

/**
 * @swagger
 * /api/reports/versions/{reportId}:
 *   get:
 *     summary: Obtenir toutes les versions d'un rapport spécifique
 *     tags: [Reports]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: reportId
 *         required: true
 *         schema: { type: string }
 *     responses:
 *       200:
 *         description: Liste des versions du rapport
 *         content:
 *           application/json:
 *             schema:
 *               type: array
 *               items:
 *                 $ref: '#/components/schemas/Report'
 */

/**
 * @swagger
 * /api/reports/download/{reportId}:
 *   get:
 *     summary: Télécharger un rapport
 *     tags: [Reports]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: reportId
 *         required: true
 *         schema: { type: string }
 *     responses:
 *       200:
 *         description: Téléchargement du rapport PDF
 *         content:
 *           application/pdf:
 *             schema:
 *               type: string
 *               format: binary
 */

/**
 * @swagger
 * /api/reports/{reportId}:
 *   put:
 *     summary: Modifier un rapport (notes, metadata...)
 *     tags: [Reports]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: reportId
 *         required: true
 *         schema: { type: string }
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               notes: { type: string }
 *               title: { type: string }
 *     responses:
 *       200:
 *         description: Rapport mis à jour
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Report'
 *
 *   delete:
 *     summary: Supprimer un rapport
 *     tags: [Reports]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: reportId
 *         required: true
 *         schema: { type: string }
 *     responses:
 *       200:
 *         description: Rapport supprimé
 */

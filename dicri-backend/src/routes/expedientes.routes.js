import { Router } from "express";
import { body, param } from "express-validator";
import {
  getExpedientes,
  getExpedienteById,
  postExpediente,
  postIndicio,
  getIndicios,
  aprobarExpediente,
  revisionExpediente,
  rechazarExpedienteCtrl,
  getHistorialExpedienteCtrl,
} from "../controllers/expedientes.controller.js";
import { authMiddleware, requireRole } from "../middleware/auth.middleware.js";

const router = Router();

/**
 * @swagger
 * tags:
 *   name: Expedientes
 *   description: Gestión de expedientes e indicios
 */

/**
 * @swagger
 * /api/expedientes:
 *   get:
 *     summary: Listar expedientes
 *     tags: [Expedientes]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Lista de expedientes
 */
router.get("/", authMiddleware, getExpedientes);

/**
 * @swagger
 * /api/expedientes/{id}:
 *   get:
 *     summary: Obtener un expediente por ID
 *     tags: [Expedientes]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         schema:
 *           type: integer
 *     responses:
 *       200:
 *         description: Expediente encontrado
 */
router.get(
  "/:id",
  authMiddleware,
  [param("id").isInt().withMessage("Id debe ser entero")],
  getExpedienteById
);

/**
 * @swagger
 * /api/expedientes:
 *   post:
 *     summary: Crear un nuevo expediente
 *     tags: [Expedientes]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - numeroExpediente
 *             properties:
 *               numeroExpediente:
 *                 type: string
 *     responses:
 *       201:
 *         description: Expediente creado
 */
router.post(
  "/",
  authMiddleware,
  [
    body("numeroExpediente")
      .notEmpty()
      .withMessage("El número de expediente es obligatorio"),
  ],
  postExpediente
);

/**
 * @swagger
 * /api/expedientes/{id}/indicios:
 *   get:
 *     summary: Listar indicios de un expediente
 *     tags: [Expedientes]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *     responses:
 *       200:
 *         description: Lista de indicios
 */
router.get(
  "/:id/indicios",
  authMiddleware,
  [param("id").isInt().withMessage("Id debe ser entero")],
  getIndicios
);

/**
 * @swagger
 * /api/expedientes/{id}/indicios:
 *   post:
 *     summary: Crear indicio para un expediente
 *     tags: [Expedientes]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 */
router.post(
  "/:id/indicios",
  authMiddleware,
  [
    param("id").isInt().withMessage("Id debe ser entero"),
    body("descripcion").notEmpty().withMessage("La descripción es obligatoria"),
  ],
  postIndicio
);

/**
 * @swagger
 * /api/expedientes/{id}/revision:
 *   post:
 *     summary: Mandar un expediente a revision
 *     tags: [Expedientes]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 */
router.post(
  "/:id/revision",
  authMiddleware,
  requireRole("Técnico"),
  [param("id").isInt().withMessage("Id debe ser entero")],
  revisionExpediente
);

/**
 * @swagger
 * /api/expedientes/{id}/aprobar:
 *   post:
 *     summary: Aprobar un expediente
 *     tags: [Expedientes]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 */
router.post(
  "/:id/aprobar",
  authMiddleware,
  requireRole("Coordinador"),
  [param("id").isInt().withMessage("Id debe ser entero")],
  aprobarExpediente
);

/**
 * @swagger
 * /api/expedientes/{id}/rechazar:
 *   post:
 *     summary: Rechazar un expediente
 *     tags: [Expedientes]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 */
router.post(
  "/:id/rechazar",
  authMiddleware,
  requireRole("Coordinador"),
  [
    param("id").isInt().withMessage("Id debe ser entero"),
    body("justificacion")
      .notEmpty()
      .withMessage("La justificación es obligatoria"),
  ],
  rechazarExpedienteCtrl
);

/**
 * @swagger
 * /api/expedientes/{id}/historial:
 *   get:
 *     summary: Obtener historial de estados de un expediente
 *     tags: [Expedientes]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 */
router.get(
  "/:id/historial",
  authMiddleware,
  [param("id").isInt().withMessage("Id debe ser entero")],
  getHistorialExpedienteCtrl
);

export default router;

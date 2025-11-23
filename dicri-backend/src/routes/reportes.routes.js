import { Router } from "express";
import { query } from "express-validator";
import { authMiddleware, requireRole } from "../middleware/auth.middleware.js";
import { getReporteExpedientes } from "../controllers/reportes.controller.js";
import { validationResult } from "express-validator";

const router = Router();

/**
 * @swagger
 * tags:
 *   name: Reportes
 *   description: Reportes y estadísticas
 */

/**
 * @swagger
 * /api/reportes/expedientes:
 *   get:
 *     summary: Reporte de expedientes filtrado por fechas y estado
 *     tags: [Reportes]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: fechaInicio
 *         schema:
 *           type: string
 *           format: date
 *       - in: query
 *         name: fechaFin
 *         schema:
 *           type: string
 *           format: date
 *       - in: query
 *         name: estado
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Reporte generado
 */

router.get(
  "/expedientes",
  authMiddleware,
  requireRole("Coordinador"),
  [
    query("fechaInicio")
      .optional()
      .isISO8601()
      .withMessage("fechaInicio debe ser fecha"),
    query("fechaFin")
      .optional()
      .isISO8601()
      .withMessage("fechaFin debe ser fecha"),
  ],
  (req, res, next) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ ok: false, errors: errors.array() });
    }
    next();
  },
  getReporteExpedientes
);

export default router;

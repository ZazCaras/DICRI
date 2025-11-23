import { Router } from "express";
import { body } from "express-validator";
import { login, postCrearUsuario } from "../controllers/auth.controller.js";

const router = Router();

/**
 * @swagger
 * tags:
 *   name: Auth
 *   description: Autenticación de usuarios
 */

/**
 * @swagger
 * /api/auth/login:
 *   post:
 *     summary: Autentica un usuario y devuelve un JWT
 *     tags: [Auth]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - username
 *               - password
 *             properties:
 *               username:
 *                 type: string
 *               password:
 *                 type: string
 *     responses:
 *       200:
 *         description: Login exitoso
 *       401:
 *         description: Credenciales inválidas
 */
router.post(
  "/login",
  [
    body("username").notEmpty().withMessage("El username es obligatorio"),
    body("password").notEmpty().withMessage("El password es obligatorio"),
  ],
  login
);

/**
 * @swagger
 * /api/auth/crearUsuario:
 *   post:
 *     summary: Crear un nuevo usuario
 *     tags: [Auth]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - nombre
 *               - rol
 *               - username
 *               - password
 *             properties:
 *               nombre:
 *                 type: string
 *               rol:
 *                 type: string
 *                 enum: [Técnico, Coordinador]
 *               username:
 *                 type: string
 *               password:
 *                 type: string
 *     responses:
 *       201:
 *         description: Usuario creado exitosamente
 *       403:
 *         description: Usuario sin permisos
 */
router.post(
  "/crearUsuario",
  [
    body("nombre").notEmpty().withMessage("El nombre es obligatorio"),
    body("rol")
      .isIn(["Técnico", "Coordinador"])
      .withMessage("El rol debe ser Técnico o Coordinador"),
    body("username").notEmpty().withMessage("El username es obligatorio"),
    body("password").notEmpty().withMessage("El password es obligatorio"),
  ],
  postCrearUsuario
);

export default router;

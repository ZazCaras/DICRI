import { validationResult } from "express-validator";
import jwt from "jsonwebtoken";
import { loginUsuario, crearUsuario } from "../services/auth.service.js";

export const login = async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ ok: false, errors: errors.array() });
  }

  const { username, password } = req.body;

  try {
    const user = await loginUsuario(username);

    if (!user) {
      return res
        .status(401)
        .json({ ok: false, message: "Credenciales inválidas" });
    }

    if (user.PasswordHash !== password) {
      return res
        .status(401)
        .json({ ok: false, message: "Credenciales inválidas" });
    }

    const payload = {
      userId: user.UsuarioId,
      name: user.Nombre,
      role: user.Rol,
    };

    const token = jwt.sign(payload, process.env.JWT_SECRET, {
      expiresIn: process.env.JWT_EXPIRES_IN || "24h",
    });

    res.json({
      ok: true,
      token,
      user: {
        id: user.UsuarioId,
        nombre: user.Nombre,
        rol: user.Rol,
      },
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ ok: false, message: "Error interno en login" });
  }
};

export const postCrearUsuario = async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ ok: false, errors: errors.array() });
  }

  const { nombre, rol, username, password } = req.body;

  try {
    const result = await crearUsuario({ nombre, rol, username, password });
    res.status(201).json({
      ok: true,
      message: "Usuario creado correctamente",
      data: result,
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ ok: false, message: "Error creando usuario" });
  }
};

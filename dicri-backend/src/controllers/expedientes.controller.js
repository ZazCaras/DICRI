import { validationResult } from "express-validator";
import {
  crearExpediente,
  listarExpedientes,
  obtenerExpedientePorId,
  crearIndicio,
  listarIndiciosPorExpediente,
  cambiarEstadoExpediente,
  rechazarExpediente,
  obtenerHistorialExpediente,
} from "../services/expedientes.service.js";

export const getExpedientes = async (req, res) => {
  try {
    const data = await listarExpedientes();
    res.json({ ok: true, data });
  } catch (err) {
    console.error(err);
    res
      .status(500)
      .json({ ok: false, message: "Error al obtener expedientes" });
  }
};

export const getExpedienteById = async (req, res) => {
  try {
    const { id } = req.params;
    const expediente = await obtenerExpedientePorId(Number(id));

    if (!expediente) {
      return res
        .status(404)
        .json({ ok: false, message: "Expediente no encontrado" });
    }

    res.json({ ok: true, data: expediente });
  } catch (err) {
    console.error(err);
    res.status(500).json({ ok: false, message: "Error al obtener expediente" });
  }
};

export const postExpediente = async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ ok: false, errors: errors.array() });
  }

  const { numeroExpediente } = req.body;
  const usuarioRegistroId = req.user.userId;

  try {
    const result = await crearExpediente(numeroExpediente, usuarioRegistroId);
    res.status(201).json({ ok: true, data: result });
  } catch (err) {
    console.error(err);
    res.status(500).json({ ok: false, message: "Error al crear expediente" });
  }
};

export const postIndicio = async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ ok: false, errors: errors.array() });
  }

  const { id } = req.params;
  const usuarioId = req.user.userId;

  try {
    const indicio = await crearIndicio(Number(id), req.body, usuarioId);
    res.status(201).json({ ok: true, data: indicio });
  } catch (err) {
    console.error(err);
    res.status(500).json({ ok: false, message: "Error al crear indicio" });
  }
};

export const getIndicios = async (req, res) => {
  const { id } = req.params;

  try {
    const indicios = await listarIndiciosPorExpediente(Number(id));
    res.json({ ok: true, data: indicios });
  } catch (err) {
    console.error(err);
    res.status(500).json({ ok: false, message: "Error al obtener indicios" });
  }
};

export const revisionExpediente = async (req, res) => {
  const { id } = req.params;
  const usuarioId = req.user.userId;

  try {
    await cambiarEstadoExpediente(Number(id), "En Revisión", usuarioId);
    res.json({ ok: true, message: "Expediente enviado a revisión" });
  } catch (err) {
    console.error(err);
    res
      .status(500)
      .json({ ok: false, message: "Error al cambiar estado de expediente" });
  }
};

export const aprobarExpediente = async (req, res) => {
  const { id } = req.params;
  const usuarioId = req.user.userId;

  try {
    await cambiarEstadoExpediente(Number(id), "Aprobado", usuarioId);
    res.json({ ok: true, message: "Expediente aprobado" });
  } catch (err) {
    console.error(err);
    res.status(500).json({ ok: false, message: "Error al aprobar expediente" });
  }
};

export const rechazarExpedienteCtrl = async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ ok: false, errors: errors.array() });
  }

  const { id } = req.params;
  const { justificacion } = req.body;
  const usuarioId = req.user.userId;

  try {
    await rechazarExpediente(Number(id), usuarioId, justificacion);
    res.json({ ok: true, message: "Expediente rechazado" });
  } catch (err) {
    console.error(err);
    res
      .status(500)
      .json({ ok: false, message: "Error al rechazar expediente" });
  }
};

export const getHistorialExpedienteCtrl = async (req, res) => {
  const { id } = req.params;

  try {
    const historial = await obtenerHistorialExpediente(Number(id));
    res.json({ ok: true, data: historial });
  } catch (err) {
    console.error(err);
    res.status(500).json({ ok: false, message: "Error al obtener historial" });
  }
};

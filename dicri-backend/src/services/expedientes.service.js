import { getPool } from "../db.js";

export const crearExpediente = async (numeroExpediente, usuarioRegistroId) => {
  const pool = await getPool();

  const result = await pool
    .request()
    .input("NumeroExpediente", numeroExpediente)
    .input("UsuarioRegistroId", usuarioRegistroId)
    .execute("dicri.sp_ExpedienteCrear");

  return result.recordset[0];
};

export const listarExpedientes = async () => {
  const pool = await getPool();

  const result = await pool.request().execute("dicri.sp_ExpedienteListar");

  return result.recordset;
};

export const obtenerExpedientePorId = async (expedienteId) => {
  const pool = await getPool();

  const result = await pool
    .request()
    .input("ExpedienteId", expedienteId)
    .execute("dicri.sp_ExpedientePorId");

  return result.recordset[0] || null;
};

export const crearIndicio = async (expedienteId, data, usuarioRegistroId) => {
  const pool = await getPool();

  const { descripcion, color, tamano, peso, ubicacion } = data;

  const result = await pool
    .request()
    .input("ExpedienteId", expedienteId)
    .input("Descripcion", descripcion)
    .input("Color", color || null)
    .input("Tamano", tamano || null)
    .input("Peso", peso || null)
    .input("Ubicacion", ubicacion || null)
    .input("UsuarioRegistroId", usuarioRegistroId)
    .execute("dicri.sp_IndicioCrear");

  return result.recordset[0];
};

export const listarIndiciosPorExpediente = async (expedienteId) => {
  const pool = await getPool();

  const result = await pool
    .request()
    .input("ExpedienteId", expedienteId)
    .execute("dicri.sp_IndiciosPorExpediente");

  return result.recordset;
};

export const cambiarEstadoExpediente = async (
  expedienteId,
  nuevoEstado,
  usuarioId
) => {
  const pool = await getPool();

  await pool
    .request()
    .input("ExpedienteId", expedienteId)
    .input("NuevoEstado", nuevoEstado)
    .input("UsuarioId", usuarioId)
    .execute("dicri.sp_ExpedienteCambiarEstado");
};

export const rechazarExpediente = async (
  expedienteId,
  usuarioCoordinadorId,
  justificacion
) => {
  const pool = await getPool();

  await pool
    .request()
    .input("ExpedienteId", expedienteId)
    .input("UsuarioCoordinadorId", usuarioCoordinadorId)
    .input("Justificacion", justificacion)
    .execute("dicri.sp_ExpedienteRechazar");
};

export const obtenerHistorialExpediente = async (expedienteId) => {
  const pool = await getPool();

  const result = await pool
    .request()
    .input("ExpedienteId", expedienteId)
    .execute("dicri.sp_ExpedienteHistorial");

  return result.recordset;
};

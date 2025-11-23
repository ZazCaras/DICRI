import { getPool } from "../db.js";

export const reporteExpedientes = async (fechaInicio, fechaFin, estado) => {
  const pool = await getPool();

  const result = await pool
    .request()
    .input("FechaInicio", fechaInicio || null)
    .input("FechaFin", fechaFin || null)
    .input("Estado", estado || null)
    .execute("dicri.sp_ReporteExpedientes");

  return result.recordset;
};

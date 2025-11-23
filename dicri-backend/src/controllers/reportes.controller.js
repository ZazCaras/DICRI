import { reporteExpedientes } from "../services/reportes.service.js";

export const getReporteExpedientes = async (req, res) => {
  const { fechaInicio, fechaFin, estado } = req.query;

  try {
    const data = await reporteExpedientes(
      fechaInicio || null,
      fechaFin || null,
      estado || null
    );
    res.json({ ok: true, data });
  } catch (err) {
    console.error(err);
    res.status(500).json({ ok: false, message: "Error al generar reporte" });
  }
};

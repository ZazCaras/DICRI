import React, { useState } from "react";
import { api } from "../api";

export default function Reportes({ user }) {
  const [fechaInicio, setFechaInicio] = useState("");
  const [fechaFin, setFechaFin] = useState("");
  const [estado, setEstado] = useState("");
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(false);

  if (user.rol !== "Coordinador") {
    return <p>Solo los coordinadores pueden acceder a los reportes.</p>;
  }

  const handleBuscar = async (e) => {
    e.preventDefault();
    setLoading(true);

    const params = new URLSearchParams();
    if (fechaInicio) params.append("fechaInicio", fechaInicio);
    if (fechaFin) params.append("fechaFin", fechaFin);
    if (estado) params.append("estado", estado);

    const res = await api.get(`/api/reportes/expedientes?${params.toString()}`);

    if (res.ok) {
      setData(res.data);
    }

    setLoading(false);
  };

  return (
    <div>
      <h2 className="text-xl font-bold mb-4">Reportes de expedientes</h2>

      <form
        onSubmit={handleBuscar}
        className="mb-6 p-4 border rounded-xl bg-gray-50 grid grid-cols-1 md:grid-cols-4 gap-4 items-end"
      >
        <div>
          <label className="block text-sm font-medium mb-1">Fecha inicio</label>
          <input
            type="date"
            className="w-full border rounded px-3 py-2"
            value={fechaInicio}
            onChange={(e) => setFechaInicio(e.target.value)}
          />
        </div>

        <div>
          <label className="block text-sm font-medium mb-1">Fecha fin</label>
          <input
            type="date"
            className="w-full border rounded px-3 py-2"
            value={fechaFin}
            onChange={(e) => setFechaFin(e.target.value)}
          />
        </div>

        <div>
          <label className="block text-sm font-medium mb-1">Estado</label>
          <select
            className="w-full border rounded px-3 py-2"
            value={estado}
            onChange={(e) => setEstado(e.target.value)}
          >
            <option value="">Todos</option>
            <option value="Registrado">Registrado</option>
            <option value="En Revisión">En Revisión</option>
            <option value="Aprobado">Aprobado</option>
            <option value="Rechazado">Rechazado</option>
          </select>
        </div>

        <div>
          <button
            type="submit"
            className="w-full bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded"
          >
            {loading ? "Cargando..." : "Generar reporte"}
          </button>
        </div>
      </form>

      {data.length === 0 ? (
        <p className="text-sm text-gray-500">
          No hay datos para los filtros seleccionados.
        </p>
      ) : (
        <div className="overflow-x-auto">
          <table className="min-w-full text-sm border">
            <thead className="bg-gray-100">
              <tr>
                <th className="p-2 border">ID</th>
                <th className="p-2 border">Número</th>
                <th className="p-2 border">Fecha</th>
                <th className="p-2 border">Estado</th>
                <th className="p-2 border">Técnico</th>
              </tr>
            </thead>
            <tbody>
              {data.map((e) => (
                <tr key={e.ExpedienteId} className="hover:bg-gray-50">
                  <td className="p-2 border">{e.ExpedienteId}</td>
                  <td className="p-2 border">{e.NumeroExpediente}</td>
                  <td className="p-2 border">
                    {new Date(e.FechaRegistro).toLocaleString()}
                  </td>
                  <td className="p-2 border">{e.Estado}</td>
                  <td className="p-2 border">{e.TecnicoRegistro}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

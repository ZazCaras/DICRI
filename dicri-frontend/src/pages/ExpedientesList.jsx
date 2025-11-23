import React, { useEffect, useState } from "react";
import { api } from "../api";
import { useNavigate } from "react-router-dom";

export default function ExpedientesList({ user }) {
  const [expedientes, setExpedientes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [numeroExpediente, setNumeroExpediente] = useState("");
  const [errorMsg, setErrorMsg] = useState("");
  const navigate = useNavigate();

  const load = async () => {
    setLoading(true);
    const res = await api.get("/api/expedientes");
    if (res.ok) {
      setExpedientes(res.data);
    }
    setLoading(false);
  };

  useEffect(() => {
    load();
  }, []);

  const estadoPill = (estadoNombre) => {
    let color = "";

    switch (estadoNombre) {
      case "Registrado":
        color = "bg-blue-100 text-blue-800";
        break;

      case "En Revisión":
        color = "bg-amber-100 text-amber-700";
        break;

      case "Aprobado":
        color = "bg-green-100 text-green-700";
        break;

      case "Rechazado":
        color = "bg-red-100 text-red-700";
        break;

      default:
        color = "bg-gray-100 text-gray-700";
    }

    return (
      <span className={`px-3 py-1 rounded-full text-xs font-semibold ${color}`}>
        {estadoNombre}
      </span>
    );
  };

  const handleCrear = async (e) => {
    e.preventDefault();
    setErrorMsg("");

    if (!numeroExpediente.trim()) {
      setErrorMsg("El número de expediente es obligatorio.");
      return;
    }

    const res = await api.post("/api/expedientes", {
      numeroExpediente: numeroExpediente.trim(),
    });

    if (!res.ok) {
      setErrorMsg(res.message || "Error al crear expediente.");
      return;
    }

    setNumeroExpediente("");
    load();
  };

  return (
    <div>
      <div className="flex justify-between items-center mb-4">
        <h2 className="text-xl font-bold">Expedientes</h2>
      </div>

      
      {(user.rol === "Técnico" || user.rol === "Coordinador") && (
        <form
          onSubmit={handleCrear}
          className="mb-6 p-4 border rounded-xl bg-gray-50"
        >
          <h3 className="font-semibold mb-2">Registrar nuevo expediente</h3>
          {errorMsg && <p className="mb-2 text-sm text-red-600">{errorMsg}</p>}
          <div className="flex flex-col sm:flex-row gap-2 items-start sm:items-end">
            <div className="flex-1">
              <label className="block text-sm font-medium mb-1">
                Número de expediente
              </label>
              <input
                className="w-full border rounded px-3 py-2"
                value={numeroExpediente}
                onChange={(e) => setNumeroExpediente(e.target.value)}
                placeholder="Ej. DICRI-2025-0001"
              />
            </div>
            <button
              type="submit"
              className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded"
            >
              Crear
            </button>
          </div>
        </form>
      )}

      {loading ? (
        <p>Cargando expedientes...</p>
      ) : expedientes.length === 0 ? (
        <p>No hay expedientes registrados.</p>
      ) : (
        <div className="overflow-x-auto">
          <table className="min-w-full text-sm border">
            <thead className="bg-gray-100">
              <tr>
                <th className="p-2 border">ID</th>
                <th className="p-2 border">Número</th>
                <th className="p-2 border">Fecha</th>
                <th className="p-2 border">Técnico</th>
                <th className="p-2 border flex justify-center">Estado</th>
                <th className="p-2 border"></th>
              </tr>
            </thead>
            <tbody>
              {console.log(expedientes)}
              {expedientes.map((e) => (
                <tr key={e.ExpedienteId} className="hover:bg-gray-50">
                  <td className="p-2 border">{e.ExpedienteId}</td>
                  <td className="p-2 border">{e.NumeroExpediente}</td>
                  <td className="p-2 border">
                    {new Date(e.FechaRegistro).toLocaleString()}
                  </td>
                  <td className="p-2 border">{e.TecnicoRegistro}</td>
                  <td className="p-2 border flex justify-center">
                    {estadoPill(e.Estado)}
                  </td>
                  <td className="p-2 border text-right">
                    <button
                      className="text-blue-600 hover:underline text-sm"
                      onClick={() => navigate(`/expedientes/${e.ExpedienteId}`)}
                    >
                      Ver detalle
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

import React, { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { api } from "../api";

export default function ExpedienteDetail({ user }) {
  const { id } = useParams();
  const [expediente, setExpediente] = useState(null);
  const [indicios, setIndicios] = useState([]);
  const [loading, setLoading] = useState(true);

  const [indicioForm, setIndicioForm] = useState({
    descripcion: "",
    color: "",
    tamano: "",
    peso: "",
    ubicacion: "",
  });

  const [rechazoJustificacion, setRechazoJustificacion] = useState("");
  const [message, setMessage] = useState("");

  const load = async () => {
    setLoading(true);
    const [exp, inds] = await Promise.all([
      api.get(`/api/expedientes/${id}`),
      api.get(`/api/expedientes/${id}/indicios`),
    ]);

    if (exp.ok) setExpediente(exp.data);
    if (inds.ok) setIndicios(inds.data);
    setLoading(false);
  };

  useEffect(() => {
    load();
  }, [id]);

  const estadoColor = (estadoId) => {
    switch (estadoId) {
      case 1:
        return "text-blue-800"; // Registrado
      case 2:
        return "text-amber-500"; // EnRevisión
      case 3:
        return "text-green-700"; // Aprobado
      case 4:
        return "text-red-600"; // Rechazado
      default:
        return "text-gray-700";
    }
  };

  const estadoId = expediente?.EstadoId;

  // Indicios
  const handleChangeIndicio = (e) => {
    setIndicioForm({
      ...indicioForm,
      [e.target.name]: e.target.value,
    });
  };

  const handleCrearIndicio = async (e) => {
    e.preventDefault();
    setMessage("");

    if (!indicioForm.descripcion.trim()) {
      setMessage("La descripción es obligatoria.");
      return;
    }

    const res = await api.post(`/api/expedientes/${id}/indicios`, {
      ...indicioForm,
    });

    if (!res.ok) {
      setMessage(res.message || "Error al crear indicio.");
      return;
    }

    setIndicioForm({
      descripcion: "",
      color: "",
      tamano: "",
      peso: "",
      ubicacion: "",
    });

    load();
  };

  // Enviar a revisión
  const handleEnviarRevision = async () => {
    setMessage("");

    if (indicios.length === 0) {
      setMessage(
        "Debe registrar al menos un indicio antes de enviar a revisión."
      );
      return;
    }

    const res = await api.post(`/api/expedientes/${id}/revision`);

    if (!res.ok) {
      setMessage(res.message || "No se pudo enviar a revisión.");
      return;
    }

    setExpediente({
      ...expediente,
      Estado: "EnRevisión",
      EstadoId: 2,
    });

    setMessage("Expediente enviado a revisión.");
    load();
  };

  // Aprobar o rechazar
  const handleAprobar = async () => {
    setMessage("");
    const res = await api.post(`/api/expedientes/${id}/aprobar`);

    if (!res.ok) {
      setMessage(res.message || "Error al aprobar.");
      return;
    }

    setMessage("Expediente aprobado.");
    load();
  };

  const handleRechazar = async (e) => {
    e.preventDefault();

    if (!rechazoJustificacion.trim()) {
      setMessage("Debe ingresar una justificación válida.");
      return;
    }

    const res = await api.post(`/api/expedientes/${id}/rechazar`, {
      justificacion: rechazoJustificacion.trim(),
    });

    if (!res.ok) {
      setMessage(res.message || "Error al rechazar.");
      return;
    }

    setMessage("Expediente rechazado.");
    setRechazoJustificacion("");
    load();
  };

  if (loading) return <p>Cargando expediente...</p>;
  if (!expediente) return <p>No se encontró el expediente.</p>;

  return (
    <div className="space-y-8">
      {/* Datos del expediente */}
      <div className="p-6 border rounded-xl bg-white shadow-sm">
        <div className="flex justify-between items-start">
          <div>
            <h2 className="text-2xl font-bold mb-2">
              Expediente #{expediente.ExpedienteId}
            </h2>

            <p>
              <b>Número:</b> {expediente.NumeroExpediente}
            </p>
            <p>
              <b>Fecha:</b>{" "}
              {new Date(expediente.FechaRegistro).toLocaleString()}
            </p>
            <p>
              <b>Técnico:</b> {expediente.TecnicoRegistro}
            </p>
          </div>

          <div className="text-right">
            <p className="text-sm text-gray-500">Estado actual</p>
            <p
              className={`text-xl font-bold ${estadoColor(
                expediente.EstadoId
              )}`}
            >
              {expediente.Estado}
            </p>
          </div>
        </div>
      </div>

      {message && (
        <p className="text-center p-3 bg-blue-100 text-blue-700 rounded">
          {message}
        </p>
      )}

      {/* Motivo de rechazo */}
      {expediente.Estado === "Rechazado" && expediente.JustificacionRechazo && (
        <section className="p-6 border-l-4 border-red-500 bg-red-50 rounded-xl shadow-sm">
          <h3 className="text-xl font-semibold text-red-800 mb-2">
            Motivo del rechazo
          </h3>
          <p className="text-red-700 whitespace-pre-line">
            {expediente.JustificacionRechazo}
          </p>
        </section>
      )}

      {/* Tabla de indicois */}
      <section className="p-6 border rounded-xl bg-white shadow-sm">
        <h3 className="text-xl font-semibold mb-4">Indicios registrados</h3>

        {indicios.length === 0 ? (
          <p className="text-gray-500">No hay indicios registrados aún.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm border">
              <thead className="bg-gray-100">
                <tr>
                  <th className="p-2 border">ID</th>
                  <th className="p-2 border">Descripción</th>
                  <th className="p-2 border">Color</th>
                  <th className="p-2 border">Tamaño</th>
                  <th className="p-2 border">Peso</th>
                  <th className="p-2 border">Ubicación</th>
                  <th className="p-2 border">Fecha</th>
                </tr>
              </thead>
              <tbody>
                {indicios.map((i) => (
                  <tr key={i.IndicioId} className="hover:bg-gray-50">
                    <td className="p-2 border">{i.IndicioId}</td>
                    <td className="p-2 border">{i.Descripcion}</td>
                    <td className="p-2 border">{i.Color}</td>
                    <td className="p-2 border">{i.Tamano}</td>
                    <td className="p-2 border">{i.Peso}</td>
                    <td className="p-2 border">{i.Ubicacion}</td>
                    <td className="p-2 border">
                      {new Date(i.FechaRegistro).toLocaleString()}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {/* Agregar indicios */}
      {user.rol === "Técnico" && estadoId === 1 && (
        <section className="p-6 border rounded-xl bg-white shadow-sm">
          <h3 className="text-xl font-semibold mb-4">Agregar indicio</h3>

          <form
            onSubmit={handleCrearIndicio}
            className="grid grid-cols-1 md:grid-cols-2 gap-4"
          >
            <div className="md:col-span-2">
              <label className="block font-medium">Descripción *</label>
              <textarea
                name="descripcion"
                className="w-full border rounded px-3 py-2"
                value={indicioForm.descripcion}
                onChange={handleChangeIndicio}
              />
            </div>

            <input
              className="border rounded px-3 py-2"
              placeholder="Color"
              name="color"
              value={indicioForm.color}
              onChange={handleChangeIndicio}
            />

            <input
              className="border rounded px-3 py-2"
              placeholder="Tamaño"
              name="tamano"
              value={indicioForm.tamano}
              onChange={handleChangeIndicio}
            />

            <input
              className="border rounded px-3 py-2"
              placeholder="Peso"
              name="peso"
              value={indicioForm.peso}
              onChange={handleChangeIndicio}
            />

            <input
              className="border rounded px-3 py-2"
              placeholder="Ubicación"
              name="ubicacion"
              value={indicioForm.ubicacion}
              onChange={handleChangeIndicio}
            />

            <div className="md:col-span-2 flex justify-end">
              <button
                type="submit"
                className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded"
              >
                Guardar indicio
              </button>
            </div>
          </form>

          {/* Envio a revision */}
          <div className="mt-6 text-right">
            <button
              onClick={handleEnviarRevision}
              disabled={indicios.length === 0}
              className={`px-4 py-2 rounded text-white font-semibold transition-all
                ${
                  indicios.length === 0
                    ? "bg-gray-400 cursor-not-allowed"
                    : "bg-green-600 hover:bg-green-700"
                }`}
            >
              Enviar expediente a revisión
            </button>
          </div>
        </section>
      )}

      {/* Dashboard del Coordinador (para rechazar o aprobar expedientes) */}
      {console.log(user, estadoId)}
      {user.rol === "Coordinador" && estadoId === 2 && (
        <section className="p-6 border rounded-xl bg-white shadow-lg">
          <h3 className="text-xl font-semibold mb-4">Revisar expediente</h3>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="p-4 border rounded-xl bg-red-50 shadow-sm">
              <h4 className="font-semibold text-red-800 mb-2">
                Rechazar expediente
              </h4>
              <p className="text-sm mb-2 text-red-700">
                Justificación requerida *
              </p>

              <form onSubmit={handleRechazar}>
                <textarea
                  className="w-full border rounded px-3 py-2 mb-3"
                  value={rechazoJustificacion}
                  onChange={(e) => setRechazoJustificacion(e.target.value)}
                />

                <button
                  type="submit"
                  className="w-full bg-red-600 hover:bg-red-700 text-white px-4 py-2 rounded"
                >
                  Rechazar
                </button>
              </form>
            </div>

            <div className="p-4 border rounded-xl bg-green-50 shadow-sm">
              <h4 className="font-semibold text-green-800 mb-2">
                Aprobar expediente
              </h4>
              <p className="text-sm mb-4 text-green-700">
                Si todos los datos son correctos, apruebe el expediente.
              </p>
              <button
                onClick={handleAprobar}
                className="w-full bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded"
              >
                Aprobar
              </button>
            </div>
          </div>
        </section>
      )}
    </div>
  );
}

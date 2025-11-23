import React, { useEffect, useState } from "react";
import { api } from "../api";

export default function Home({ user }) {
  const [stats, setStats] = useState(null);

  useEffect(() => {
    const load = async () => {
      const res = await api.get("/api/expedientes");
      if (res.ok) {
        const byEstado = res.data.reduce((acc, e) => {
          acc[e.Estado] = (acc[e.Estado] || 0) + 1;
          return acc;
        }, {});
        setStats(byEstado);
      }
    };
    load();
  }, []);

  return (
    <div>
      <h2 className="text-2xl font-bold mb-2">Bienvenido, {user.nombre}</h2>
      <p className="text-gray-600 mb-6">
        Estás autenticado como <b>{user.rol}</b>.
      </p>

      {stats && (
        <div className="grid gap-4 grid-cols-1 sm:grid-cols-2 md:grid-cols-4">
          {Object.entries(stats).map(([estado, cantidad]) => (
            <div
              key={estado}
              className="border rounded-xl p-4 shadow-sm bg-gray-50"
            >
              <p className="text-sm text-gray-500">Expedientes {estado}</p>
              <p className="text-2xl font-bold">{cantidad}</p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

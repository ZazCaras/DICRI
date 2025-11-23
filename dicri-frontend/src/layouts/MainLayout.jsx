import React from "react";
import { NavLink } from "react-router-dom";

export default function MainLayout({ user, onLogout, children }) {
  return (
    <div className="min-h-screen bg-white text-gray-800">
      {/* Header */}
      <header className="bg-gradient-to-r from-blue-900 to-blue-700 text-white shadow-lg">
        <div className="p-4 px-6 flex justify-between items-center">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-blue-500/30 flex items-center justify-center">
              <span className="text-lg font-bold text-blue-200">D</span>
            </div>
            <h1 className="text-xl font-semibold tracking-wide">
              DICRI - Sistema de Evidencias
            </h1>
          </div>

          <div className="flex items-center gap-4">
            <span className="text-gray-200">
              {user.nombre} <span className="opacity-80">({user.rol})</span>
            </span>

            <button
              onClick={onLogout}
              className="bg-amber-500 hover:bg-amber-600 transition-all 
                         px-4 py-2 rounded-lg shadow-md font-medium text-white"
            >
              CERRAR SESIÓN
            </button>
          </div>
        </div>

        <nav className="px-6 pb-3 flex gap-4 text-sm">
          <NavLink
            to="/"
            className={({ isActive }) =>
              `px-3 py-1 rounded-full ${
                isActive ? "bg-white/20 font-semibold" : "hover:bg-white/10"
              }`
            }
          >
            Inicio
          </NavLink>
          <NavLink
            to="/expedientes"
            className={({ isActive }) =>
              `px-3 py-1 rounded-full ${
                isActive ? "bg-white/20 font-semibold" : "hover:bg-white/10"
              }`
            }
          >
            Expedientes
          </NavLink>
          {user.rol === "Coordinador" && (
            <NavLink
              to="/reportes"
              className={({ isActive }) =>
                `px-3 py-1 rounded-full ${
                  isActive ? "bg-white/20 font-semibold" : "hover:bg-white/10"
                }`
              }
            >
              Reportes
            </NavLink>
          )}
        </nav>
      </header>

      <main className="p-6">{children}</main>
    </div>
  );
}

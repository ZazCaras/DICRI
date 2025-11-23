import { useState } from "react";
import { api } from "../api";

export default function Login({ onLoginSuccess }) {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [errorMsg, setErrorMsg] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();

    const result = await api.login(username, password);

    if (!result.ok) {
      setErrorMsg(result.message || "Credenciales inválidas");
      return;
    }

    localStorage.setItem("token", result.token);
    localStorage.setItem("user", JSON.stringify(result.user));

    onLoginSuccess(result.user);
  };

  return (
    <div
      className="min-h-screen min-w-full flex items-center justify-center
                    bg-gradient-to-br from-blue-900 to-blue-700
                    bg-fixed"
    >
      <form
        onSubmit={handleSubmit}
        className="bg-white/10 backdrop-blur-md 
                   border border-white/20 shadow-lg 
                   p-8 rounded-2xl w-full max-w-md 
                   text-white"
      >
        <h1 className="text-3xl font-bold text-center mb-2 tracking-wide">
          DICRI
        </h1>
        <p className="text-center text-gray-200 mb-6">
          Sistema de Gestión de Evidencias
        </p>

        {errorMsg && (
          <p className="mb-4 text-red-400 font-bold text-center">{errorMsg}</p>
        )}

        <div className="mb-4">
          <label className="block mb-1 text-sm font-medium text-gray-200">
            Usuario
          </label>
          <input
            type="text"
            className="w-full p-3 rounded-lg bg-white/20 
                       placeholder-gray-300 text-white 
                       focus:outline-none focus:ring-2 focus:ring-blue-300"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            placeholder="Ingrese usuario..."
          />
        </div>

        <div className="mb-6">
          <label className="block mb-1 text-sm font-medium text-gray-200">
            Contraseña
          </label>
          <input
            type="password"
            className="w-full p-3 rounded-lg bg-white/20 
                       placeholder-gray-300 text-white 
                       focus:outline-none focus:ring-2 focus:ring-blue-300"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Ingrese contraseña..."
          />
        </div>

        <button
          type="submit"
          className="w-full py-3 rounded-lg bg-amber-500 hover:bg-amber-400 
                     transition-all font-semibold shadow-lg"
        >
          Iniciar sesión
        </button>
      </form>
    </div>
  );
}

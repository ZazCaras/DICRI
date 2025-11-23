import React, { useState, useEffect } from "react";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";

import Login from "./components/Login";
import MainLayout from "./layouts/MainLayout";

import Home from "./pages/Home";
import ExpedientesList from "./pages/ExpedientesList";
import ExpedienteDetail from "./pages/ExpedienteDetail";
import Reportes from "./pages/Reportes";

export default function App() {
  const [user, setUser] = useState(null);

  useEffect(() => {
    const savedUser = localStorage.getItem("user");
    if (savedUser) {
      setUser(JSON.parse(savedUser));
    }
  }, []);

  const logout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    setUser(null);
  };

  if (!user) {
    return <Login onLoginSuccess={(u) => setUser(u)} />;
  }

  return (
    <BrowserRouter>
      <MainLayout user={user} onLogout={logout}>
        <Routes>
          <Route path="/" element={<Home user={user} />} />
          <Route
            path="/expedientes"
            element={<ExpedientesList user={user} />}
          />
          <Route
            path="/expedientes/:id"
            element={<ExpedienteDetail user={user} />}
          />
          <Route path="/reportes" element={<Reportes user={user} />} />


          <Route path="*" element={<Navigate to="/" />} />
        </Routes>
      </MainLayout>
    </BrowserRouter>
  );
}

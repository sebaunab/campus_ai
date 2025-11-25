// src/App.tsx
import { useEffect, useState } from "react";
import { BrowserRouter, Routes, Route } from "react-router-dom";

// Sidebar y tipo Section
import Sidebar, { type Section } from "./components/Layout/Sidebar";

import Dashboard from "./pages/Dashboard";
import Cursos from "./pages/Cursos";
import Archivos from "./pages/Archivos";
import Chatbot from "./pages/Chatbot";
import Calendario from "./pages/Calendario";
import Notas from "./pages/Notas";
import ProfesorAddFAQ from "./pages/ProfesorAddFAQ";
import LoginPage, { type SessionData } from "./pages/LoginPage";
import Register from "./pages/Register";


// ---------------------------------------------
// App interna: maneja sesión + layout principal
// ---------------------------------------------
const MainApp: React.FC = () => {
  const [activeSection, setActiveSection] = useState<Section>("tablero");
  const [session, setSession] = useState<SessionData | null>(null);

  // Recuperar sesión desde localStorage al recargar la página
  useEffect(() => {
    const token = localStorage.getItem("token");
    const role = localStorage.getItem("role") as SessionData["role"] | null;
    const email = localStorage.getItem("email");

    if (token && role && email) {
      setSession({ token, role, email });
    }
  }, []);

  // Cerrar sesión
  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("role");
    localStorage.removeItem("email");
    setSession(null);
    setActiveSection("tablero");
  };

  // Si no hay sesión, mostramos login
  if (!session) {
    return <LoginPage onLoginSuccess={setSession} />;
  }

  // Si hay sesión, mostramos el layout principal
  return (
    <div className="flex h-screen bg-gray-50 text-gray-800">
      {/* Menú lateral */}
      <Sidebar
        active={activeSection}
        onSelect={setActiveSection}
        onLogout={handleLogout}
      />

      {/* Contenido central */}
      <main className="flex-1 overflow-y-auto p-0.2">
        {activeSection === "tablero" && (
          <Dashboard role={session.role} email={session.email} />
        )}
        {activeSection === "cursos" && <Cursos />}
        {activeSection === "archivos" && (
          <Archivos role={session.role} email={session.email} />
        )}
        {activeSection === "chatbot" && <Chatbot />}
        {activeSection === "calendario" && <Calendario />}
        {activeSection === "notas" && <Notas />}
        {activeSection === "faq" && session.role === "profesor" && <ProfesorAddFAQ />}

      </main>
    </div>
  );
};


// ---------------------------------------------
// App raíz: define las rutas
// ---------------------------------------------
const App: React.FC = () => {
  return (
    <BrowserRouter>
      <Routes>
        {/* Página de registro accesible sin sesión */}
        <Route path="/register" element={<Register />} />

        {/* Cualquier otra ruta usa la app principal (login + sidebar + dashboard) */}
        <Route path="/*" element={<MainApp />} />
      </Routes>
    </BrowserRouter>
  );
};

export default App;

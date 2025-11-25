// src/components/layout/AppLayout.tsx
import { useState } from "react";

import Sidebar, { type Section } from "./Sidebar";
import RightPanel from "./RightPanel";
import ChatDock from "../../chat/ChatDock";
import Dashboard from "../../pages/Dashboard";
import FilesPage from "../../pages/Files";
// import CursosPage from "../../pages/Cursos"; // si después quieres usar "cursos"

export default function AppLayout() {
  // usamos el tipo Section que viene desde Sidebar
  const [activeSection, setActiveSection] = useState<Section>("tablero");

  return (
    <div className="flex h-screen bg-gray-50 text-gray-800">
      {/* Sidebar recibe cuál está activo y cómo cambiarlo */}
      <Sidebar
        active={activeSection}
        onSelect={(section) => setActiveSection(section)}
      />

      {/* Contenido central */}
      <main className="flex-1 overflow-y-auto p-6">
        {activeSection === "tablero" && <Dashboard />}
        {activeSection === "archivos" && <FilesPage />}
        {/* aquí podrías agregar más cosas, por ejemplo: */}
        {/* {activeSection === "cursos" && <CursosPage />} */}
      </main>

      <RightPanel />
      <ChatDock />
    </div>
  );
}

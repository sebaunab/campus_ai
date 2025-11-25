// src/components/Layout/Sidebar.tsx

export type Section =
  | "tablero"
  | "cursos"
  | "archivos"
  | "chatbot"
  | "calendario"
  | "notas"
  | "faq"; // 👈 NUEVA sección para respuestas del chatbot

type SidebarProps = {
  active: Section;
  onSelect: (section: Section) => void;
  onLogout?: () => void;
};

export default function Sidebar({ active, onSelect, onLogout }: SidebarProps) {
  // Leemos el rol desde localStorage (por defecto alumno)
  const storedRole =
    typeof window !== "undefined" ? localStorage.getItem("role") : null;

  const role = storedRole === "profesor" ? "profesor" : "alumno";

  return (
    <aside className="w-60 bg-red-600 text-white flex flex-col justify-between">
      <div>
        <div className="p-4 text-xl font-bold border-b border-red-600 flex items-center justify-between">
          <span>Campus IA</span>
          <span className="text-[10px] bg-white/10 px-2 py-0.5 rounded-full">
            {role === "profesor" ? "PROFESOR" : "ALUMNO"}
          </span>
        </div>

        <nav className="mt-4 flex flex-col">
          <button
            className={`px-4 py-2 text-left hover:bg-red-700 ${
              active === "tablero" ? "bg-red-700" : ""
            }`}
            onClick={() => onSelect("tablero")}
          >
            🏠 Tablero
          </button>

          <button
            className={`px-4 py-2 text-left hover:bg-red-700 ${
              active === "cursos" ? "bg-red-700" : ""
            }`}
            onClick={() => onSelect("cursos")}
          >
            📚 Cursos
          </button>

          <button
            className={`px-4 py-2 text-left hover:bg-red-700 ${
              active === "archivos" ? "bg-red-700" : ""
            }`}
            onClick={() => onSelect("archivos")}
          >
            📂 Archivos
          </button>

          <button
            className={`px-4 py-2 text-left hover:bg-red-700 ${
              active === "chatbot" ? "bg-red-700" : ""
            }`}
            onClick={() => onSelect("chatbot")}
          >
            💬 Chatbot
          </button>

          <button
            className={`px-4 py-2 text-left hover:bg-red-700 ${
              active === "calendario" ? "bg-red-700" : ""
            }`}
            onClick={() => onSelect("calendario")}
          >
            📅 Calendario
          </button>

          <button
            className={`px-4 py-2 text-left hover:bg-red-700 ${
              active === "notas" ? "bg-red-700" : ""
            }`}
            onClick={() => onSelect("notas")}
          >
            🗒️ Notas
          </button>

          {/* Extra visible solo para profesores */}
          {role === "profesor" && (
            <div className="mt-4 border-t border-red-500 pt-2">
              <p className="px-4 text-[11px] uppercase tracking-wide text-red-100 mb-1">
                Zona profesor
              </p>

              <button
                className="px-4 py-2 text-left hover:bg-red-700 text-sm w-full"
                onClick={() => onSelect("archivos")}
              >
                📤 Zona de administración
              </button>

              <button
                className={`px-4 py-2 text-left hover:bg-red-700 text-sm w-full ${
                  active === "faq" ? "bg-red-700" : ""
                }`}
                onClick={() => onSelect("faq")}
              >
                🧠 Respuestas del chatbot
              </button>
            </div>
          )}
        </nav>
      </div>

      {/* Pie con sesión + botón Cerrar sesión */}
      <div className="p-4 text-xs border-t border-red-600 space-y-2">
        <div>© 2025 Campus IA</div>
        <div className="text-[10px] text-red-100">
          Sesión: <span className="font-semibold">{role}</span>
        </div>

        <button
          type="button"
          onClick={onLogout}
          className="mt-1 w-full text-[11px] rounded bg-red-800 hover:bg-red-700 py-1.5 border border-red-300 transition"
        >
          Cerrar sesión
        </button>
      </div>
    </aside>
  );
}

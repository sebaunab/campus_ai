// src/pages/Files.tsx
import { useEffect, useState } from "react";
import type { FormEvent } from "react";

const API_BASE = import.meta.env.VITE_API_BASE || "http://127.0.0.1:8000";

type FileItem = {
  id: number;
  name: string;
  url: string;
  course?: string;
  course_folder?: string;
  folder?: string;
};

const COURSES = [
  { key: "mecanica", label: "Mecánica" },
  { key: "ciberseguridad", label: "Ciberseguridad" },
  { key: "fisica", label: "Física" },
  { key: "matematica", label: "Matemática" },
  { key: "universidad", label: "Universidad" },
  { key: "practica2", label: "Práctica II" },
  { key: "proyecto", label: "Proyecto de Título" },
];

export default function FilesPage() {
  const [files, setFiles] = useState<FileItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [course, setCourse] = useState("mecanica");
  const [file, setFile] = useState<File | null>(null);

  // 👇 rol desde localStorage (por defecto alumno)
  const role =
    (typeof window !== "undefined" && localStorage.getItem("role")) ||
    "alumno";

  const loadFiles = async () => {
    setLoading(true);
    try {
      const res = await fetch(`${API_BASE}/api/files`);
      if (!res.ok) throw new Error("Error al obtener archivos");
      const data = (await res.json()) as FileItem[];
      setFiles(data);
    } catch (e) {
      console.error("Error cargando archivos", e);
      alert("No se pudieron cargar los archivos");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadFiles();
  }, []);

  const handleUpload = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!file) return;

    const form = new FormData();
    form.append("course", course);
    form.append("file", file);

    setUploading(true);
    try {
      const res = await fetch(`${API_BASE}/api/files/upload`, {
        method: "POST",
        body: form,
      });
      if (!res.ok) {
        let msg = "desconocido";
        try {
          const err = await res.json();
          msg = err.detail || msg;
        } catch {
          /* ignore */
        }
        alert("Error al subir: " + msg);
      } else {
        await loadFiles();
        setFile(null);
        e.currentTarget.reset();
      }
    } catch (err) {
      console.error(err);
      alert("Error de red al subir archivo");
    } finally {
      setUploading(false);
    }
  };

  const getLocationLabel = (f: FileItem) => {
    const base = f.folder || f.course_folder || f.course || "";
    if (!base || base === ".") return "Raíz de storage";
    return base;
  };

  return (
    <div className="h-full flex flex-col">
      {/* Header */}
      <div className="border-b px-6 py-4 flex items-center justify-between">
        <div>
          <h1 className="text-xl font-semibold">Archivos</h1>
          <p className="text-xs text-gray-500">
            Todos los documentos que puede usar el chatbot desde
            <code> storage/</code>.
          </p>
        </div>
        <button
          className="text-xs px-3 py-1 border rounded hover:bg-gray-50"
          onClick={loadFiles}
          disabled={loading}
        >
          {loading ? "Actualizando..." : "Actualizar"}
        </button>
      </div>

      {/* Contenido */}
      <div className="flex-1 overflow-y-auto p-6 space-y-8">
        {/* Formulario de subida: SOLO PROFESOR */}
        {role === "profesor" ? (
          <section className="max-w-xl border rounded-lg bg-white p-4 shadow-sm">
            <h2 className="font-semibold mb-3 text-sm">
              Agregar nuevo archivo (solo profesor)
            </h2>

            <form onSubmit={handleUpload} className="space-y-3">
              <div className="flex flex-col gap-1 text-sm">
                <label className="font-medium">Ramo / Carpeta</label>
                <select
                  value={course}
                  onChange={(e) => setCourse(e.target.value)}
                  className="border rounded px-2 py-1 text-sm"
                >
                  {COURSES.map((c) => (
                    <option key={c.key} value={c.key}>
                      {c.label}
                    </option>
                  ))}
                </select>
              </div>

              <div className="flex flex-col gap-1 text-sm">
                <label className="font-medium">Archivo</label>
                <input
                  type="file"
                  onChange={(e) => setFile(e.target.files?.[0] || null)}
                  className="text-sm"
                  required
                />
              </div>

              <button
                type="submit"
                disabled={uploading || !file}
                className="bg-red-600 hover:bg-red-700 text-white px-4 py-1.5 rounded text-sm disabled:opacity-60"
              >
                {uploading ? "Subiendo..." : "Subir archivo"}
              </button>
            </form>
          </section>
        ) : (
          <section className="max-w-xl border rounded-lg bg-white p-4 shadow-sm">
            <h2 className="font-semibold mb-2 text-sm">Subida de archivos</h2>
            <p className="text-xs text-gray-500">
              Solo los <span className="font-semibold">profesores</span> pueden
              subir nuevos documentos. Si necesitas agregar un archivo, pídele a
              tu profesor que lo suba al sistema.
            </p>
          </section>
        )}

        {/* Lista de archivos */}
        <section>
          <div className="flex items-baseline justify-between mb-3">
            <h2 className="font-semibold text-sm">Todos los archivos</h2>
            {files.length > 0 && (
              <span className="text-[11px] text-gray-500">
                {files.length} archivo(s)
              </span>
            )}
          </div>

          {files.length === 0 && !loading && (
            <p className="text-xs text-gray-500">
              No hay archivos aún. El profesor puede subir documentos desde
              esta misma página.
            </p>
          )}

          <div className="space-y-3">
            {files.map((f) => (
              <div
                key={f.id}
                className="border rounded-lg bg-white p-3 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 shadow-sm"
              >
                <div>
                  <div className="text-sm font-medium break-all">
                    {f.name}
                  </div>
                  <div className="text-[11px] text-gray-500 mt-0.5">
                    Carpeta:{" "}
                    <span className="font-semibold">
                      {getLocationLabel(f)}
                    </span>
                  </div>
                </div>

                <div className="flex gap-2 text-xs">
                  <a
                    href={API_BASE + f.url}
                    target="_blank"
                    rel="noreferrer"
                    className="bg-red-600 hover:bg-red-700 text-white px-3 py-1 rounded"
                  >
                    Abrir
                  </a>
                  <button
                    className="border px-3 py-1 rounded hover:bg-gray-50"
                    onClick={async () => {
                      try {
                        await navigator.clipboard.writeText(API_BASE + f.url);
                        alert("Link copiado ✅");
                      } catch {
                        alert("No se pudo copiar el link");
                      }
                    }}
                  >
                    Copiar link
                  </button>
                </div>
              </div>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}

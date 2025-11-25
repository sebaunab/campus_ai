// src/pages/Archivos.tsx
import { useEffect, useState } from "react";

type FileItem = {
  id: number | string;
  filename: string;
  url: string;
  uploaded_at: string;
  size_bytes?: number;
  content_type?: string;
};

type ArchivosProps = {
  role: "alumno" | "profesor";
  email: string;
};

function formatSize(bytes?: number) {
  if (!bytes && bytes !== 0) return "-";
  if (bytes === 0) return "0 B";
  const units = ["B", "KB", "MB", "GB"];
  let i = 0;
  let value = bytes;
  while (value >= 1024 && i < units.length - 1) {
    value /= 1024;
    i++;
  }
  return `${value.toFixed(1)} ${units[i]}`;
}

export default function Archivos({ role, email }: ArchivosProps) {
  const [files, setFiles] = useState<FileItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchFiles = async () => {
      try {
        const res = await fetch("http://localhost:8000/api/files");
        if (!res.ok) {
          console.error("Error HTTP al cargar archivos:", res.status);
          setFiles([]);
          return;
        }

        const data = await res.json();
        if (Array.isArray(data)) {
          setFiles(data);
        } else {
          console.error("Respuesta inesperada:", data);
          setFiles([]);
        }
      } catch (err) {
        console.error("Error cargando archivos:", err);
        setFiles([]);
      } finally {
        setLoading(false);
      }
    };

    fetchFiles();
  }, []);

  return (
    <div className="p-6">
      {/* Encabezado tipo Canvas */}
      <div className="flex items-center justify-between mb-4">
        <div>
          <h1 className="text-2xl font-bold text-red-600">Archivos</h1>
          <p className="text-sm text-gray-600">
            Aquí encontrarás todos los archivos que se han subido a la
            plataforma.
          </p>
          <p className="mt-1 text-xs text-gray-500">
            Sesión: <span className="font-medium">{email}</span>{" "}
            ({role === "profesor" ? "Profesor" : "Alumno"})
          </p>
        </div>

        {/* Filtros / acciones (placeholder, como Canvas) */}
        <div className="flex gap-2">
          <button className="px-3 py-1.5 text-sm border border-gray-300 rounded-md hover:bg-gray-50">
            Ordenar
          </button>
          <button className="px-3 py-1.5 text-sm border border-gray-300 rounded-md hover:bg-gray-50">
            Filtrar
          </button>
        </div>
      </div>

      {/* Contenedor de tabla tipo Canvas */}
      <div className="mt-4 bg-white border border-gray-200 rounded-lg shadow-sm overflow-hidden">
        {loading ? (
          <div className="p-4 text-sm text-gray-600">Cargando archivos…</div>
        ) : files.length === 0 ? (
          <div className="p-6 text-sm text-gray-500">
            No hay archivos subidos aún.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-full text-sm">
              <thead className="bg-gray-50 border-b border-gray-200">
                <tr>
                  <th className="px-4 py-3 text-left font-semibold text-gray-700">
                    Nombre
                  </th>
                  <th className="px-4 py-3 text-left font-semibold text-gray-700">
                    Tipo
                  </th>
                  <th className="px-4 py-3 text-left font-semibold text-gray-700">
                    Tamaño
                  </th>
                  <th className="px-4 py-3 text-left font-semibold text-gray-700">
                    Fecha de subida
                  </th>
                  <th className="px-4 py-3 text-right font-semibold text-gray-700">
                    Acciones
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {files.map((file) => {
                  const extension =
                    (file.filename ?? "FILE")
                      .split(".")
                      .pop()
                      ?.toUpperCase() ?? "FILE";

                  return (
                    <tr
                      key={file.id}
                      className="hover:bg-gray-50 transition-colors"
                    >
                      {/* Nombre + iconito tipo Canvas */}
                      <td className="px-4 py-3 align-middle">
                        <div className="flex items-center gap-2">
                          <div className="w-8 h-8 flex items-center justify-center rounded bg-red-50 border border-red-100 text-xs font-semibold text-red-600">
                            {extension}
                          </div>
                          <span className="font-medium text-gray-800 truncate max-w-[260px]">
                            {file.filename ?? "Archivo sin nombre"}
                          </span>
                        </div>
                      </td>

                      {/* Tipo (MIME) */}
                      <td className="px-4 py-3 text-gray-600">
                        {file.content_type || "-"}
                      </td>

                      {/* Tamaño */}
                      <td className="px-4 py-3 text-gray-600">
                        {formatSize(file.size_bytes)}
                      </td>

                      {/* Fecha */}
                      <td className="px-4 py-3 text-gray-600">
                        {new Date(file.uploaded_at).toLocaleString()}
                      </td>

                      {/* Acciones */}
                      <td className="px-4 py-3 text-right">
                        <a
                          href={file.url}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex items-center gap-1 text-sm text-red-600 hover:text-red-700"
                        >
                          Ver / Eliminar
                        </a>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}

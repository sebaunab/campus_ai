import { useMemo } from "react";

type Hit = { id: number; name: string; url?: string };
const API_BASE = import.meta.env.VITE_API_BASE || "http://127.0.0.1:8000";

function fileMeta(name: string) {
  const ext = name.split(".").pop()?.toLowerCase() || "";
  const map: Record<string, { icon: string; badge: string }> = {
    pdf: { icon: "📕", badge: "PDF" },
    docx: { icon: "📝", badge: "DOCX" },
    doc: { icon: "📝", badge: "DOC" },
    xlsx: { icon: "📊", badge: "XLSX" },
    csv: { icon: "📄", badge: "CSV" },
    pptx: { icon: "📽️", badge: "PPTX" },
    txt: { icon: "📃", badge: "TXT" },
  };
  return map[ext] ?? { icon: "📁", badge: ext.toUpperCase() || "FILE" };
}

export default function ResultsPanel({ hits }: { hits: Hit[] }) {
  const items = useMemo(
    () =>
      (hits || []).map((h) => {
        const { icon, badge } = fileMeta(h.name);
        const href = h.url ? API_BASE + h.url : "#";
        return { ...h, icon, badge, href };
      }),
    [hits]
  );

  if (!hits || hits.length === 0) {
    return (
      <div className="h-full flex items-center justify-center p-10">
        <div className="text-center text-gray-500">
          <div className="text-5xl mb-3">🔎</div>
          <p className="text-sm">No hay archivos por mostrar.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="p-4 space-y-4">
      {items.map((h) => (
        <div
          key={h.id}
          className="border rounded-lg bg-white p-4 shadow-sm hover:shadow-md transition-all"
        >
          <div className="flex items-start gap-3 mb-2">
            <div className="text-3xl">{h.icon}</div>

            <div className="flex-1">
              {/* Nombre completo, sin cortar, con ajuste vertical */}
              <div className="font-medium text-sm break-all leading-snug">
                {h.name}
              </div>
            </div>

            <span className="text-[10px] px-2 py-0.5 rounded-full bg-red-100 text-red-700 whitespace-nowrap">
              {h.badge}
            </span>
          </div>

          {/* Botones */}
          <div className="flex gap-2 mt-3">
            <a
              href={h.href}
              target="_blank"
              className="text-xs bg-red-600 hover:bg-red-700 text-white px-3 py-1 rounded"
            >
              Abrir
            </a>

            <button
              className="text-xs border px-3 py-1 rounded hover:bg-gray-50"
              onClick={async () => {
                try {
                  await navigator.clipboard.writeText(h.href);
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
  );
}

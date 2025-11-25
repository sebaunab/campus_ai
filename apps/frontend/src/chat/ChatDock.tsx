import { useState, useEffect, useRef } from "react";
import { postJSON } from "../lib/api";
import ResultsPanel from "./ResultsPanel";

type Msg = { role: "user" | "assistant"; content: string };
type Hit = { id: number; name: string; url?: string };

const API_BASE = import.meta.env.VITE_API_BASE || "http://127.0.0.1:8000";

type Variant = "floating" | "inline" | "full";

export default function ChatDock({ variant = "full" }: { variant?: Variant }) {
  const [open, setOpen] = useState(variant === "full" || variant === "inline");
  const [messages, setMessages] = useState<Msg[]>([]);
  const [hits, setHits] = useState<Hit[]>([]);
  const [input, setInput] = useState("");

  const endRef = useRef<HTMLDivElement | null>(null);
  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, hits]);

  const sendMessage = async () => {
    if (!input.trim()) return;

    const userMsg: Msg = { role: "user", content: input };
    setMessages((m) => [...m, userMsg]);
    setInput("");

    try {
      const data = await postJSON<{ reply: string; hits: Hit[] }>("/chat", {
        messages: [...messages, userMsg],
      });

      // respuesta textual (explicación del ramo, etc.)
      setMessages((m) => [...m, { role: "assistant", content: data.reply }]);
      // archivos/enlaces
      setHits(data.hits ?? []);
    } catch {
      setMessages((m) => [
        ...m,
        { role: "assistant", content: "Error al consultar el backend." },
      ]);
      setHits([]);
    }
  };

  /** ------- VARIANTE FULL SCREEN ------- */
  if (variant === "full") {
    return (
      <div className="h-screen w-full grid grid-cols-1 md:grid-cols-[1fr_380px] bg-gray-100">
        {/* Chat principal */}
        <div className="flex flex-col h-screen bg-white shadow-sm">
          {/* Header */}
          <div className="h-14 bg-blue-600 text-white flex items-center justify-between px-4">
            <div className="font-semibold">Campus IA — Chat</div>
          </div>

          {/* Mensajes */}
          <div className="flex-1 overflow-y-auto p-4 space-y-3">
            {messages.length === 0 && (
              <div className="text-gray-500 text-center mt-24">
                Inicia una conversación 👇
              </div>
            )}
            {messages.map((m, i) => (
              <div
                key={i}
                className={`max-w-[70%] leading-relaxed rounded-2xl px-4 py-2 text-sm ${
                  m.role === "user"
                    ? "bg-blue-400 text-white ml-auto"
                    : "bg-gray-100 text-gray-900"
                }`}
              >
                {m.content}
              </div>
            ))}
            <div ref={endRef} />
          </div>

          {/* Input */}
          <div className="bg-white border-t p-3">
            <div className="flex gap-2">
              <input
                className="flex-1 border rounded-full px-5 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-red-500"
                placeholder="Escribe tu mensaje…"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && sendMessage()}
              />
              <button
                onClick={sendMessage}
                className="bg-blue-600 hover:bg-red-700 text-white px-4 py-2 rounded-full text-sm"
              >
                Enviar
              </button>
            </div>
          </div>
        </div>

        {/* Panel lateral de resultados */}
        <aside className="hidden md:flex h-screen flex-col bg-white border-l">
          <div className="h-13 bg-white border-b px-5 flex items-center font-semibold">
            Resultados
          </div>
          <div className="flex-1 overflow-y-auto">
            <ResultsPanel hits={hits} />
          </div>
        </aside>
      </div>
    );
  }

  /** ------- VARIANTE INLINE (embebido en tarjeta) ------- */
  if (variant === "inline") {
    return (
      <div className="w-full max-w-[720px] h-[70vh] bg-white border rounded-xl shadow flex flex-col overflow-hidden">
        <div className="bg-red-600 text-white p-3 font-semibold">Campus AI Chat</div>
        <div className="flex-1 overflow-y-auto p-3 space-y-2 text-sm">
          {messages.map((m, i) => (
            <div
              key={i}
              className={`p-2 rounded ${
                m.role === "user" ? "bg-red-50 text-right" : "bg-gray-100"
              }`}
            >
              {m.content}
            </div>
          ))}
          {hits.length > 0 && (
            <div className="mt-3">
              <div className="text-xs text-gray-500 mb-1">Archivos encontrados:</div>
              <ul className="space-y-1">
                {hits.map((h) => (
                  <li key={h.id} className="text-sm border rounded p-1">
                    {h.url ? (
                      <a
                        href={API_BASE + h.url}
                        target="_blank"
                        className="text-red-600 underline"
                      >
                        {h.name}
                      </a>
                    ) : (
                      <span>{h.name}</span>
                    )}
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
        <div className="border-t p-2 flex gap-2">
          <input
            className="flex-1 border rounded px-3 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-red-500"
            placeholder="Escribe tu pregunta..."
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && sendMessage()}
          />
          <button
            onClick={sendMessage}
            className="bg-red-600 text-white px-3 py-2 rounded text-sm"
          >
            Enviar
          </button>
        </div>
      </div>
    );
  }

  /** ------- VARIANTE FLOTANTE (widget) ------- */
  return (
    <>
      <button
        onClick={() => setOpen(!open)}
        className="fixed bottom-6 right-6 z-50 bg-red-600 hover:bg-red-700 text-white rounded-full w-14 h-14 shadow-lg flex items-center justify-center text-2xl font-bold"
      >
        💬
      </button>

      {open && (
        <div className="fixed bottom-24 right-6 z-50 w-80 h-112 bg-white border rounded-xl shadow-xl flex flex-col overflow-hidden">
          <div className="bg-red-600 text-white p-3 font-semibold">Campus AI Chat</div>
          <div className="flex-1 overflow-y-auto p-3 space-y-2 text-sm">
            {messages.map((m, i) => (
              <div
                key={i}
                className={`p-2 rounded ${
                  m.role === "user" ? "bg-red-50 text-right" : "bg-gray-100"
                }`}
              >
                {m.content}
              </div>
            ))}
            {hits.length > 0 && (
              <div className="mt-3">
                <div className="text-xs text-gray-500 mb-1">Archivos encontrados:</div>
                <ul className="space-y-1">
                  {hits.map((h) => (
                    <li key={h.id} className="text-sm border rounded p-1">
                      {h.url ? (
                        <a
                          href={API_BASE + h.url}
                          target="_blank"
                          className="text-red-600 underline"
                        >
                          {h.name}
                        </a>
                      ) : (
                        <span>{h.name}</span>
                      )}
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
          <div className="border-t p-2 flex gap-2">
            <input
              className="flex-1 border rounded px-2 py-1 text-sm focus:outline-none focus:ring-1 focus:ring-red-500"
              placeholder="Escribe tu pregunta..."
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && sendMessage()}
            />
            <button
              onClick={sendMessage}
              className="bg-red-600 text-white px-3 py-1 rounded text-sm"
            >
              Enviar
            </button>
          </div>
        </div>
      )}
    </>
  );
}

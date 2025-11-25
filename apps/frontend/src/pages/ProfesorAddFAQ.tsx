import { useState } from "react";

export default function ProfesorAddFAQ() {
  const [question, setQuestion] = useState("");
  const [answer, setAnswer] = useState("");
  const [msg, setMsg] = useState("");

  const handleSave = async () => {
    const token = localStorage.getItem("token");

    const res = await fetch("http://localhost:8000/api/faq/add", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Authorization": `Bearer ${token}`,
      },
      body: JSON.stringify({ question, answer }),
    });

    const data = await res.json();
    setMsg(data.msg || "Error");
  };

  return (
    <div className="p-6">
      <h1 className="text-xl font-bold mb-4">Agregar Respuesta al Chatbot</h1>

      <input
        className="border p-2 w-full mb-2"
        placeholder="Pregunta"
        value={question}
        onChange={(e) => setQuestion(e.target.value)}
      />

      <textarea
        className="border p-2 w-full mb-2"
        placeholder="Respuesta"
        rows={4}
        value={answer}
        onChange={(e) => setAnswer(e.target.value)}
      />

      <button
        onClick={handleSave}
        className="bg-blue-600 text-white px-4 py-2 rounded"
      >
        Guardar Respuesta
      </button>

      {msg && <p className="mt-2 text-green-500">{msg}</p>}
    </div>
  );
}

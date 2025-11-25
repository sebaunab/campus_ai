import { useState } from "react";

const API = import.meta.env.VITE_API_BASE || "http://127.0.0.1:8000";

export default function LoginPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const handleLogin = async () => {
    const res = await fetch(`${API}/api/auth/login`, {
      method: "POST",
      headers: {"Content-Type": "application/json"},
      body: JSON.stringify({ email, password }),
    });

    const data = await res.json();

    if (!res.ok) {
      alert(data.detail || "Error");
      return;
    }

    // Guardar token y rol
    localStorage.setItem("token", data.access_token);
    localStorage.setItem("role", data.role);

    alert("Sesión iniciada como " + data.role);
    window.location.href = "/"; // redirige al dashboard
  };

  return (
    <div className="flex flex-col items-center mt-20">
      <h1 className="text-2xl font-bold mb-4">Iniciar Sesión</h1>

      <input
        type="email"
        placeholder="Correo"
        className="border px-3 py-1 mb-2"
        onChange={(e) => setEmail(e.target.value)}
      />

      <input
        type="password"
        placeholder="Contraseña"
        className="border px-3 py-1 mb-2"
        onChange={(e) => setPassword(e.target.value)}
      />

      <button
        className="bg-red-600 text-white px-4 py-1 rounded"
        onClick={handleLogin}
      >
        Entrar
      </button>
    </div>
  );
}

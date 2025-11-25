import React, { useState } from "react";

type Role = "alumno" | "profesor";

interface RegisterResponse {
  msg: string;
  user: {
    id: number;
    email: string;
    role: Role;
  };
}

interface ErrorResponse {
  detail?: string;
}

const Register: React.FC = () => {
  const [email, setEmail] = useState<string>("");
  const [password, setPassword] = useState<string>("");
  const [role, setRole] = useState<Role>("alumno");
  const [message, setMessage] = useState<string>("");

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setMessage("");

    try {
      const res = await fetch("http://localhost:8000/api/auth/register", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ email, password, role }),
      });

      const data: RegisterResponse | ErrorResponse = await res.json();

      if (!res.ok) {
        const errorData = data as ErrorResponse;
        setMessage(errorData.detail ?? "Error al crear usuario");
        return;
      }

      const okData = data as RegisterResponse;
      setMessage(`Usuario creado: ${okData.user.email}`);

      // limpiar formulario
      setEmail("");
      setPassword("");
      setRole("alumno");
    } catch (error) {
      console.error(error);
      setMessage("Error de conexión con el servidor");
    }
  };

  return (
    <div className="flex justify-center items-center min-h-screen bg-gray-100">
      <form
        onSubmit={handleSubmit}
        className="p-6 bg-white rounded shadow-md w-96"
      >
        <h1 className="text-2xl font-bold mb-4 text-center">
          Crear nuevo usuario
        </h1>

        <label className="block font-semibold mb-1">Correo:</label>
        <input
          type="email"
          required
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          className="w-full mb-3 p-2 border rounded"
        />

        <label className="block font-semibold mb-1">Contraseña:</label>
        <input
          type="password"
          required
          minLength={8}
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          className="w-full mb-3 p-2 border rounded"
        />

        <label className="block font-semibold mb-1">Rol:</label>
        <select
          value={role}
          onChange={(e) => setRole(e.target.value as Role)}
          className="w-full mb-4 p-2 border rounded"
        >
          <option value="alumno">Alumno</option>
          <option value="profesor">Profesor</option>
        </select>

        <button
          type="submit"
          className="w-full bg-blue-600 text-white py-2 rounded hover:bg-blue-700 transition"
        >
          Crear Usuario
        </button>

        {message && (
          <p className="mt-4 text-center font-semibold text-red-600">
            {message}
          </p>
        )}
      </form>
    </div>
  );
};

export default Register;

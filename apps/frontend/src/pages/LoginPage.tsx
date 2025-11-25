// src/pages/LoginPage.tsx
import React, { useState } from "react";

export type Role = "alumno" | "profesor";

export interface SessionData {
  token: string;
  role: Role;
  email: string;
}

interface LoginProps {
  onLoginSuccess: (session: SessionData) => void;
}

type Mode = "login" | "register";

// 👇 tipo de respuesta del backend para LOGIN
type LoginResponse =
  | {
      access_token: string;
      role: Role;
      email: string;
    }
  | {
      access_token: string;
      user: {
        id: number;
        email: string;
        role: Role;
      };
    };

export default function LoginPage({ onLoginSuccess }: LoginProps) {
  const [mode, setMode] = useState<Mode>("login");

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState<Role>("alumno");

  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const [infoMsg, setInfoMsg] = useState("");

  const API_BASE = "http://localhost:8000/api/auth";

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg("");
    setInfoMsg("");
    setLoading(true);

    try {
      if (mode === "login") {
        // --- LOGIN ---
        const res = await fetch(`${API_BASE}/login`, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({ email, password }),
        });

        if (!res.ok) {
          const data = (await res.json().catch(() => ({}))) as {
            detail?: string;
          };
          throw new Error(data.detail || "Error al iniciar sesión");
        }

        // ✅ respuesta tipada sin any
        const raw = (await res.json()) as LoginResponse;

        // ✅ soporta { role, email } y { user: { role, email } }
        const token = raw.access_token;
        const resolvedRole: Role =
          "role" in raw ? raw.role : raw.user.role;
        const resolvedEmail: string =
          "email" in raw ? raw.email : raw.user.email;

        // Guarda la sesión en localStorage
        localStorage.setItem("token", token);
        localStorage.setItem("role", resolvedRole);
        localStorage.setItem("email", resolvedEmail);

        const session: SessionData = {
          token,
          role: resolvedRole,
          email: resolvedEmail,
        };

        onLoginSuccess(session);
      } else {
        // --- REGISTER ---
        const res = await fetch(`${API_BASE}/register`, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({ email, password, role }),
        });

        if (!res.ok) {
          const data = (await res.json().catch(() => ({}))) as {
            detail?: string;
          };
          throw new Error(
            data.detail || "Error al registrar usuario"
          );
        }

        // Registro exitoso
        setInfoMsg(
          "Cuenta creada correctamente. Ahora puedes iniciar sesión con tus credenciales."
        );
        setMode("login");
        setPassword("");
      }
    } catch (err: unknown) {
      if (err instanceof Error) {
        setErrorMsg(err.message || "Ocurrió un error");
      } else {
        setErrorMsg("Ocurrió un error inesperado");
      }
    } finally {
      setLoading(false);
    }
  };

  const isLogin = mode === "login";

  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-900">
      <div className="w-full max-w-md bg-slate-800/80 text-slate-100 rounded-2xl shadow-xl p-8 border border-slate-700">
        <div className="mb-6 text-center">
          <h1 className="text-2xl font-bold tracking-tight">
            Campus<span className="text-sky-400">IA</span>
          </h1>
          <p className="text-sm text-slate-300 mt-1">
            {isLogin
              ? "Inicia sesión como alumno o profesor"
              : "Crea tu cuenta como alumno o profesor"}
          </p>
        </div>

        {/* Mensajes */}
        {errorMsg && (
          <div className="mb-3 rounded-lg bg-red-500/10 border border-red-500/60 px-3 py-2 text-sm text-red-200">
            {errorMsg}
          </div>
        )}
        {infoMsg && (
          <div className="mb-3 rounded-lg bg-emerald-500/10 border border-emerald-500/60 px-3 py-2 text-sm text-emerald-200">
            {infoMsg}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm mb-1" htmlFor="email">
              Correo institucional
            </label>
            <input
              id="email"
              type="email"
              placeholder="nombre.apellido@unab.cl"
              className="w-full rounded-lg bg-slate-900/60 border border-slate-600 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-sky-500 focus:border-sky-500"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              autoComplete="email"
            />
          </div>

          <div>
            <label className="block text-sm mb-1" htmlFor="password">
              Contraseña
            </label>
            <input
              id="password"
              type="password"
              placeholder="••••••••"
              className="w-full rounded-lg bg-slate-900/60 border border-slate-600 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-sky-500 focus:border-sky-500"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              minLength={8}
              autoComplete={isLogin ? "current-password" : "new-password"}
            />
            {!isLogin && (
              <p className="mt-1 text-xs text-slate-400">
                Mínimo 8 caracteres (el backend acepta hasta 72).
              </p>
            )}
          </div>

          {/* Selección de rol SOLO en registro */}
          {!isLogin && (
            <div>
              <span className="block text-sm mb-1">Tipo de usuario</span>
              <div className="flex gap-4 text-sm">
                <label className="inline-flex items-center gap-1">
                  <input
                    type="radio"
                    name="role"
                    value="alumno"
                    checked={role === "alumno"}
                    onChange={() => setRole("alumno")}
                    className="accent-sky-500"
                  />
                  Alumno
                </label>
                <label className="inline-flex items-center gap-1">
                  <input
                    type="radio"
                    name="role"
                    value="profesor"
                    checked={role === "profesor"}
                    onChange={() => setRole("profesor")}
                    className="accent-amber-400"
                  />
                  Profesor
                </label>
              </div>
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full mt-2 inline-flex items-center justify-center gap-2 rounded-lg bg-sky-500 hover:bg-sky-400 disabled:bg-sky-600 px-4 py-2.5 text-sm font-semibold text-white transition"
          >
            {loading
              ? isLogin
                ? "Ingresando..."
                : "Creando cuenta..."
              : isLogin
              ? "Iniciar sesión"
              : "Registrarme"}
          </button>
        </form>

        {/* Cambio de modo login / registro */}
        <div className="mt-4 text-xs text-slate-300 text-center">
          {isLogin ? (
            <>
              ¿Aún no tienes cuenta?{" "}
              <button
                type="button"
                className="text-sky-400 hover:underline font-medium"
                onClick={() => {
                  setMode("register");
                  setErrorMsg("");
                  setInfoMsg("");
                }}
              >
                Crear una cuenta nueva
              </button>
            </>
          ) : (
            <>
              ¿Ya tienes cuenta?{" "}
              <button
                type="button"
                className="text-sky-400 hover:underline font-medium"
                onClick={() => {
                  setMode("login");
                  setErrorMsg("");
                  // dejamos el infoMsg por si el usuario acaba de registrarse
                }}
              >
                Volver a iniciar sesión
              </button>
            </>
          )}
        </div>

        <div className="mt-6 text-xs text-slate-400 space-y-1">
          <p>
            • Si tu cuenta pertenece a un{" "}
            <span className="text-sky-300 font-medium">alumno</span>, verás el
            panel de estudiante.
          </p>
          <p>
            • Si tu cuenta pertenece a un{" "}
            <span className="text-amber-300 font-medium">profesor</span>, verás
            el panel docente.
          </p>
        </div>
      </div>
    </div>
  );
}

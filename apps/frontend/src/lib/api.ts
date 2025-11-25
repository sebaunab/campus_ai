// src/lib/api.ts
export const API =
  import.meta.env.VITE_API_BASE || "http://127.0.0.1:8000";

// Un tipo JSON simple para cuerpos de requests
export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json }
  | Json[];

/** POST tipado sin usar `any` */
export async function postJSON<T, B extends Json | undefined = Json>(
  path: string,
  body?: B
): Promise<T> {
  const res = await fetch(`${API}/api${path}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: body !== undefined ? JSON.stringify(body) : undefined,
  });
  if (!res.ok) throw new Error(`${path} failed with status ${res.status}`);
  return (await res.json()) as T;
}

/** GET tipado por si lo necesitas */
export async function getJSON<T>(path: string): Promise<T> {
  const res = await fetch(`${API}/api${path}`);
  if (!res.ok) throw new Error(`${path} failed with status ${res.status}`);
  return (await res.json()) as T;
}

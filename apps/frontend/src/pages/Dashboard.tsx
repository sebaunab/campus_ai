// src/pages/Dashboard.tsx

interface DashboardProps {
  role?: "alumno" | "profesor";
  email?: string;
}

export default function Dashboard({ role, email }: DashboardProps) {
  // valores por defecto cuando no te pasan props
  const userRole: "alumno" | "profesor" = role ?? "alumno";
  const userEmail = email ?? "usuario@example.com";

  return (
    <div>
      <h1 className="text-2xl font-bold mb-1">
        {userRole === "alumno" ? "Tablero del Alumno" : "Tablero del Profesor"}
      </h1>
      <p className="text-sm text-gray-500 mb-4">
        Sesión iniciada como: {userEmail}
      </p>

      <p className="text-gray-600 mb-6">
        Bienvenido a tu entorno tipo Canvas. Aquí verás tus cursos y módulos.
      </p>

      <div className="grid grid-cols-3 gap-4">
        <div className="p-4 bg-white border rounded shadow-sm">
          <h2 className="font-semibold text-blue-700">Proyecto de Título</h2>
          <p className="text-sm text-gray-500">INSW422</p>
        </div>
        <div className="p-4 bg-white border rounded shadow-sm">
          <h2 className="font-semibold text-blue-700">Ciberseguridad</h2>
          <p className="text-sm text-gray-500">PTEC107</p>
        </div>
        <div className="p-4 bg-white border rounded shadow-sm">
          <h2 className="font-semibold text-blue-700">Mecánica</h2>
          <p className="text-sm text-gray-500">CFIS332</p>
        </div>
        <div className="p-4 bg-white border rounded shadow-sm">
          <h2 className="font-semibold text-blue-700">Práctica II</h2>
          <p className="text-sm text-gray-500">INSW420</p>
        </div>
        <div className="p-4 bg-white border rounded shadow-sm">
          <h2 className="font-semibold text-blue-700">
            Sem. de Licenciatura en Ingeniería
          </h2>
          <p className="text-sm text-gray-500">INSW421</p>
        </div>
      </div>
    </div>
  );
}

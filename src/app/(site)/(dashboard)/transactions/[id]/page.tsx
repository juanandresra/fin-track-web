"use client"; 
// 🔹 Indica que este componente se ejecuta del lado del cliente en Next.js 13+

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { useSession } from "next-auth/react";

// 🔹 Interfaz para tipar las transacciones
interface Transaction {
  id: number;
  amount: number;
  type: "INCOME" | "EXPENSE";
  category: string | null;
  date: string;
}

// 🔹 Función para formatear la fecha en un formato compatible con <input type="datetime-local">
function formatDateForInput(isoDate: string) {
  const date = new Date(isoDate);
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  const hours = String(date.getHours()).padStart(2, "0");
  const minutes = String(date.getMinutes()).padStart(2, "0");

  return `${year}-${month}-${day}T${hours}:${minutes}`;
}

// 🔹 Página para editar transacción (CRUD - Update)
export default function DashboardTransactionsEditPage() {
  // 📌 Obtener el ID de la transacción desde la URL
  const params = useParams();
  const id = params.id as string;

  // 📌 Manejo de sesión para obtener el token JWT (seguridad)
  const { data: session } = useSession();
  const router = useRouter();

  // 📌 Estados locales para los campos del formulario
  const [transaction, setTransaction] = useState<Transaction | null>(null);
  const [amount, setAmount] = useState("");
  const [type, setType] = useState<"INCOME" | "EXPENSE">("INCOME");
  const [category, setCategory] = useState("");
  const [date, setDate] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  // 🔹 Cargar datos de la transacción (READ)
  useEffect(() => {
    if (!session?.accessToken) return; // Evitar peticiones si no hay token

    async function loadTransaction() {
      try {
        const res = await fetch(
          `${process.env.NEXT_PUBLIC_API_URL}/transactions/${id}`,
          {
            headers: {
              Authorization: `Bearer ${session!.accessToken}`, // JWT para seguridad
            },
          }
        );

        if (!res.ok) throw new Error("Error al cargar la transacción");

        const data = await res.json();
        // Prellenar el formulario con datos existentes
        setTransaction(data);
        setAmount(data.amount.toString());
        setType(data.type);
        setCategory(data.category ?? "");
        setDate(data.date ? formatDateForInput(data.date) : "");
      } catch (err) {
        console.error(err);
        setError("No se pudo cargar la transacción");
      }
    }

    loadTransaction();
  }, [id, session?.accessToken]);

  // 🔹 Manejar envío del formulario (UPDATE)
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const res = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL}/transactions/${id}`,
        {
          method: "PATCH", // 🔹 Método HTTP para actualizar
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${session?.accessToken}`, // JWT
          },
          body: JSON.stringify({
            amount: parseFloat(amount),
            type,
            category,
            date: date ? new Date(date).toISOString() : undefined,
          }),
        }
      );

      if (!res.ok) {
        throw new Error("Error al actualizar la transacción");
      }

      router.push("/transactions"); // 🔹 Redirigir al listado después de actualizar
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  // 🔹 Mostrar loading mientras se carga la transacción
  if (!transaction) {
    return <div className="p-6">Cargando transacción...</div>;
  }

  // 🔹 Formulario para editar
  return (
    <div className="max-w-lg mx-auto space-y-6">
      <h1 className="text-2xl font-bold">Editar Transacción</h1>

      {/* 🔹 Mostrar errores en UI */}
      {error && (
        <div className="alert alert-error">
          <span>{error}</span>
        </div>
      )}

      {/* 🔹 Formulario controlado */}
      <form onSubmit={handleSubmit} className="form-control space-y-4">
        {/* Monto */}
        <div>
          <label className="label">
            <span className="label-text">Monto</span>
          </label>
          <input
            type="number"
            step="0.01"
            className="input input-bordered w-full"
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            required
          />
        </div>

        {/* Tipo */}
        <div>
          <label className="label">
            <span className="label-text">Tipo</span>
          </label>
          <select
            className="select select-bordered w-full"
            value={type}
            onChange={(e) => setType(e.target.value as "INCOME" | "EXPENSE")}
          >
            <option value="INCOME">Ingreso</option>
            <option value="EXPENSE">Gasto</option>
          </select>
        </div>

        {/* Categoría */}
        <div>
          <label className="label">
            <span className="label-text">Categoría</span>
          </label>
          <input
            type="text"
            className="input input-bordered w-full"
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            placeholder="Ej: Sueldo, Comida, Alquiler"
          />
        </div>

        {/* Fecha */}
        <div>
          <label className="label">
            <span className="label-text">Fecha</span>
          </label>
          <input
            type="datetime-local"
            className="input input-bordered w-full"
            value={date}
            onChange={(e) => setDate(e.target.value)}
          />
        </div>

        {/* Botón */}
        <button
          type="submit"
          className={`btn btn-primary w-full ${loading ? "loading" : ""}`}
          disabled={loading}
        >
          {loading ? "Actualizando..." : "Guardar Cambios"}
        </button>
      </form>
    </div>
  );
}

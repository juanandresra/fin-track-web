'use client'; 
// 🔹 Componente del lado del cliente en Next.js 13+

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useSession } from 'next-auth/react';

// 🔹 Página para crear una nueva transacción (CRUD - Create)
export default function NewTransactionPage() {
  // 📌 Manejo de sesión para obtener el token JWT (seguridad)
  const { data: session } = useSession();
  const router = useRouter();

  // 📌 Estados locales para los campos del formulario
  const [amount, setAmount] = useState('');
  const [type, setType] = useState<'INCOME' | 'EXPENSE'>('INCOME');
  const [category, setCategory] = useState('');
  const [date, setDate] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  // 🔹 Manejar envío del formulario (CREATE)
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      // 📌 Petición POST para crear la transacción en la API
      const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/transactions`, {
        method: 'POST', // 🔹 Método HTTP para crear
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${session?.accessToken}`, // JWT para seguridad
        },
        body: JSON.stringify({
          amount: parseFloat(amount), // convertir a número decimal
          type,
          category,
          date: date ? new Date(date).toISOString() : undefined, // convertir a ISO si existe fecha
        }),
      });

      if (!res.ok) {
        throw new Error('Error al crear la transacción');
      }

      await res.json(); // opcional: se puede manejar la respuesta
      router.push('/transactions'); // 🔹 Redirigir al listado después de crear
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  // 🔹 UI del formulario para crear transacción
  return (
    <div className="max-w-lg mx-auto space-y-6">
      <h1 className="text-2xl font-bold">Nueva Transacción</h1>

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
            onChange={(e) => setType(e.target.value as 'INCOME' | 'EXPENSE')}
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
          className={`btn btn-primary w-full ${loading ? 'loading' : ''}`}
          disabled={loading}
        >
          {loading ? 'Guardando...' : 'Crear Transacción'}
        </button>
      </form>
    </div>
  );
}

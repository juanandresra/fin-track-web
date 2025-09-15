'use client';
// 🔹 Componente del lado del cliente en Next.js 13+

import { useEffect, useState } from 'react';
import { useSession } from 'next-auth/react';
import Link from 'next/link';

// 🔹 Interfaz para tipar cada transacción
interface Transaction {
  id: number;
  amount: number;
  type: 'INCOME' | 'EXPENSE';
  category: string | null;
  date: string;
}

// 🔹 Página para listar y administrar transacciones (CRUD - Read + Delete)
export default function TransactionsPage() {
  // 📌 Manejo de sesión para obtener el token JWT (seguridad)
  const { data: session } = useSession();

  // 📌 Estados locales para la lista y filtros
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [typeFilter, setTypeFilter] = useState<string>(''); // filtro por tipo
  const [startDate, setStartDate] = useState(''); // fecha inicio filtro
  const [endDate, setEndDate] = useState(''); // fecha fin filtro
  const [loading, setLoading] = useState(false);

  // 🔹 Función para cargar transacciones desde la API (READ)
  const loadTransactions = async () => {
    if (!session?.accessToken) return; // Evitar si no hay token
    setLoading(true);

    // 📌 Construir query params dinámicamente
    const params = new URLSearchParams();
    if (typeFilter) params.append('type', typeFilter);
    if (startDate && endDate) {
      params.append('startDate', startDate);
      params.append('endDate', endDate);
    }

    try {
      // 📌 Petición GET a la API con filtros
      const res = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL}/transactions?${params.toString()}`,
        {
          headers: {
            Authorization: `Bearer ${session.accessToken}`, // JWT para seguridad
          },
        },
      );

      if (!res.ok) throw new Error('Error al cargar las transacciones');

      const data = await res.json();
      setTransactions(data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  // 🔹 Cargar automáticamente al montar el componente o cambiar token
  useEffect(() => {
    loadTransactions();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [session?.accessToken]);

  // 🔹 Manejar el formulario de filtros
  const handleFilter = (e: React.FormEvent) => {
    e.preventDefault();
    loadTransactions();
  };

  // 🔹 Manejar eliminación de transacción (DELETE)
  const handleDelete = async (id: number) => {
    if (!confirm('¿Seguro que deseas eliminar esta transacción?')) return;

    try {
      await fetch(`${process.env.NEXT_PUBLIC_API_URL}/transactions/${id}`, {
        method: 'DELETE', // 🔹 Método HTTP para eliminar
        headers: {
          Authorization: `Bearer ${session?.accessToken}`, // JWT
        },
      });
      // 📌 Recargar lista después de eliminar
      loadTransactions();
    } catch (err) {
      console.error(err);
    }
  };

  // 🔹 UI
  return (
    <div className="space-y-6">
      {/* Título y botón nueva transacción */}
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">Transacciones</h1>
        <Link href="/transactions/new" className="btn btn-primary">
          + Nueva Transacción
        </Link>
      </div>

      {/* 🔹 Filtros */}
      <form onSubmit={handleFilter} className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <select
          className="select select-bordered"
          value={typeFilter}
          onChange={(e) => setTypeFilter(e.target.value)}
        >
          <option value="">Todos</option>
          <option value="INCOME">Ingresos</option>
          <option value="EXPENSE">Gastos</option>
        </select>
        <input
          type="date"
          className="input input-bordered"
          value={startDate}
          onChange={(e) => setStartDate(e.target.value)}
        />
        <input
          type="date"
          className="input input-bordered"
          value={endDate}
          onChange={(e) => setEndDate(e.target.value)}
        />
        <button type="submit" className="btn btn-secondary">
          Filtrar
        </button>
      </form>

      {/* 🔹 Tabla de transacciones */}
      <div className="overflow-x-auto">
        {loading ? (
          <div className="text-center py-6">Cargando...</div>
        ) : (
          <table className="table table-zebra w-full">
            <thead>
              <tr>
                <th>Fecha</th>
                <th>Categoría</th>
                <th>Tipo</th>
                <th>Monto</th>
                <th>Acciones</th>
              </tr>
            </thead>
            <tbody>
              {transactions.map((t) => (
                <tr key={t.id}>
                  <td>{new Date(t.date).toLocaleString()}</td>
                  <td>{t.category ?? '-'}</td>
                  <td>
                    {/* Badge según tipo */}
                    <span
                      className={`badge ${
                        t.type === 'INCOME' ? 'badge-success' : 'badge-error'
                      }`}
                    >
                      {t.type === 'INCOME' ? 'Ingreso' : 'Gasto'}
                    </span>
                  </td>
                  <td className={t.type === 'INCOME' ? 'text-green-500' : 'text-red-500'}>
                    ${t.amount}
                  </td>
                  <td>
                    {/* Botones editar / eliminar */}
                    <div className="flex gap-2">
                      <Link
                        href={`/transactions/${t.id}`}
                        className="btn btn-sm btn-outline"
                      >
                        Editar
                      </Link>
                      <button
                        onClick={() => handleDelete(t.id)}
                        className="btn btn-sm btn-error"
                      >
                        Eliminar
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
              {transactions.length === 0 && !loading && (
                <tr>
                  <td colSpan={5} className="text-center py-4">
                    No hay transacciones
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}

'use client';

import { useEffect, useState } from 'react';
import { useSession } from 'next-auth/react';

interface Summary {
  income: number;
  expense: number;
  balance: number;
  byCategory: { category: string; amount: number }[];
}

export default function ReportsPage() {
  const { data: session } = useSession();
  const [summary, setSummary] = useState<Summary | null>(null);
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [loading, setLoading] = useState(false);

  const loadSummary = async () => {
    setLoading(true);

    const params = new URLSearchParams();
    if (startDate && endDate) {
      params.append('startDate', startDate);
      params.append('endDate', endDate);
    }

    try {
      const res = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL}/reports/summary?${params.toString()}`,
        {
          headers: {
            Authorization: `Bearer ${session!.accessToken}`,
          },
        },
      );
      const data = await res.json();
      setSummary(data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleExport = async () => {
    if (!session?.accessToken) return;

    const params = new URLSearchParams();
    if (startDate && endDate) {
      params.append('startDate', startDate);
      params.append('endDate', endDate);
    }

    // descarga CSV
    const res = await fetch(
      `${process.env.NEXT_PUBLIC_API_URL}/reports/export?${params.toString()}`,
      {
        headers: {
          Authorization: `Bearer ${session.accessToken}`,
        },
      },
    );

    if (!res.ok) return alert('Error al exportar CSV');

    const blob = await res.blob();
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'reporte.csv';
    document.body.appendChild(a);
    a.click();
    a.remove();
  };

  useEffect(() => {
    loadSummary();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [session?.accessToken]);

  const handleFilter = (e: React.FormEvent) => {
    e.preventDefault();
    loadSummary();
  };

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">Reportes</h1>

      {/* Filtros */}
      <form onSubmit={handleFilter} className="grid grid-cols-1 md:grid-cols-3 gap-4">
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

      <button onClick={handleExport} className="btn btn-accent">
        Exportar CSV
      </button>

      {/* Resumen */}
      {loading && <div>Cargando...</div>}
      {summary && (
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="card bg-base-100 shadow p-4">
            <h2 className="text-sm text-gray-500">Ingresos</h2>
            <p className="text-2xl font-bold text-green-500">${summary.income}</p>
          </div>
          <div className="card bg-base-100 shadow p-4">
            <h2 className="text-sm text-gray-500">Gastos</h2>
            <p className="text-2xl font-bold text-red-500">${summary.expense}</p>
          </div>
          <div className="card bg-base-100 shadow p-4">
            <h2 className="text-sm text-gray-500">Balance</h2>
            <p className="text-2xl font-bold text-blue-500">${summary.balance}</p>
          </div>
        </div>
      )}

      {summary && summary.byCategory && (
        <div className="card bg-base-100 shadow p-4">
          <h2 className="text-lg font-bold mb-4">Distribución por categoría</h2>
          <ul>
            {summary.byCategory.map((c) => (
              <li key={c.category}>
                {c.category}: ${c.amount}
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}

"use client";
// 🔹 Componente del lado del cliente en Next.js 13+

import { useEffect, useState } from "react";
import { useSession } from "next-auth/react";
import {
  PieChart,
  Pie,
  Cell,
  Tooltip,
  ResponsiveContainer,
  Legend,
} from "recharts";

// 🔹 Paleta de colores para el gráfico
const COLORS = ["#34d399", "#f87171", "#60a5fa", "#fbbf24", "#a78bfa"];

// 🔹 Página del Dashboard: muestra KPIs y gráfico de resumen financiero
export default function DashboardPage() {
  // 📌 Manejo de sesión para obtener el token JWT (seguridad)
  const { data: session } = useSession();

  // 📌 Estado local para guardar el resumen financiero
  const [summary, setSummary] = useState<null | {
    income: number;
    expense: number;
    balance: number;
    byCategory: { category: string; amount: number }[];
  }>(null);

  // 🔹 Cargar datos de resumen al montar el componente (READ)
  useEffect(() => {
    if (!session?.accessToken) return;

    async function loadSummary() {
      try {
        // 📌 Petición GET a la API de reportes
        const res = await fetch(
          `${process.env.NEXT_PUBLIC_API_URL}/reports/summary`,
          {
            headers: {
              Authorization: `Bearer ${session!.accessToken}`, // JWT para seguridad
            },
          }
        );

        if (!res.ok) throw new Error("Error al cargar el resumen financiero");

        const data = await res.json();
        setSummary(data);
      } catch (err) {
        console.error(err);
      }
    }

    loadSummary();
  }, [session?.accessToken]);

  // 🔹 Mostrar loading mientras se carga el resumen
  if (!summary) {
    return <div className="p-6">Cargando resumen...</div>;
  }

  // 🔹 UI principal del dashboard
  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">Resumen Financiero</h1>

      {/* 🔹 KPIs: ingresos, gastos y balance */}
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

      {/* 🔹 Gráfico circular (Distribución por categoría) */}
      <div className="card bg-base-100 shadow p-4">
        <h2 className="text-lg font-bold mb-4">Distribución por categoría</h2>
        <div className="h-64">
          <ResponsiveContainer>
            <PieChart>
              <Pie
                data={summary.byCategory ?? []} // 👈 usa [] si undefined
                dataKey="amount"
                nameKey="category"
                cx="50%"
                cy="50%"
                outerRadius={80}
                fill="#8884d8"
                label
              >
                {/* 🔹 Colores dinámicos por categoría */}
                {(summary.byCategory ?? []).map((entry, index) => (
                  <Cell
                    key={`cell-${index}`}
                    fill={COLORS[index % COLORS.length]}
                  />
                ))}
              </Pie>

              {/* 🔹 Tooltip: muestra valores al pasar el mouse */}
              <Tooltip />

              {/* 🔹 Leyenda: muestra categorías con íconos */}
              <Legend
                verticalAlign="bottom" // top, bottom, middle
                align="center" // left, center, right
                iconType="circle" // square, circle, line
              />
            </PieChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
}

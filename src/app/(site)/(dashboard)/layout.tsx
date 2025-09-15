// 🔹 Layout principal del dashboard, se ejecuta en el servidor (Next.js 13+ Server Component)

import AuthSessionProvider from "@/components/providers/SessionProvider";
import Menu from "@/components/ui/Menu";
import { authOptions } from "@/app/api/auth/[...nextauth]/route";
import { getServerSession } from "next-auth";
import { redirect } from "next/navigation";

// 🔹 DashboardLayout: layout que protege las rutas internas (requiere sesión)
export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  // 📌 Validar sesión en el servidor (seguridad)
  const session = await getServerSession(authOptions);

  // 🔹 Si no hay sesión, redirigir al login
  if (!session) {
    redirect("/auth/login");
  }

  // 🔹 Estructura del layout con menú y proveedor de sesión
  return (
    <div className="min-h-screen bg-base-200 flex flex-col">
      {/* 🔹 Proveedor para que los componentes cliente puedan acceder a la sesión */}
      <AuthSessionProvider>
        {/* 🔹 Menú lateral / superior */}
        <Menu />

        {/* 🔹 Área principal donde se renderizan las páginas hijas */}
        <main className="flex-1 p-6">{children}</main>
      </AuthSessionProvider>
    </div>
  );
}

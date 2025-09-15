"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { signOut, useSession } from "next-auth/react";

const menuItems = [
  { name: "Resumen", href: "/" },
  { name: "Transacciones", href: "/transactions" },
  { name: "Reportes", href: "/reports" },
];

export default function Menu() {
  const pathname = usePathname();
  const { data: session } = useSession();

  return (
    <div className="navbar bg-base-100 shadow-sm px-6">
      <>
        <div className="flex-1">
          <Link href="/" className="text-xl font-bold">
            FinTrack
          </Link>
        </div>
        <div className="flex-none">
          <ul className="menu menu-horizontal px-1">
            {menuItems.map((item) => (
              <li key={item.href}>
                <Link
                  href={item.href}
                  className={
                    pathname === item.href ? "active font-semibold" : ""
                  }
                >
                  {item.name}
                </Link>
              </li>
            ))}
          </ul>
          <button
            onClick={() => signOut({ callbackUrl: "/auth/login" })}
            className="btn btn-error btn-sm ml-4"
          >
            Cerrar sesión, {session?.user?.name || session?.user?.email}
          </button>
        </div>
      </>
    </div>
  );
}

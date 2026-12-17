"use client";

import { useState, type ReactNode } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";

const NAV_LINKS = [
  { href: "/admin", label: "Dashboard", icon: "◫" },
  { href: "/admin/orders", label: "Orders", icon: "📋" },
  { href: "/admin/settings", label: "Settings", icon: "⚙" },
];

export default function AdminLayoutClient({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const [loggingOut, setLoggingOut] = useState(false);

  async function handleLogout() {
    setLoggingOut(true);
    await fetch("/api/admin/logout", { method: "POST" });
    router.push("/admin/login");
    router.refresh();
  }

  // Don't render admin nav on the login page
  if (pathname === "/admin/login") {
    return <>{children}</>;
  }

  return (
    <div className="flex min-h-screen bg-stone-100">
      {/* Sidebar */}
      <aside className="flex w-56 flex-shrink-0 flex-col border-r border-stone-200 bg-white">
        <div className="border-b border-stone-100 px-5 py-5">
          <p className="font-serif text-lg text-stone-800">Little Keepsakes</p>
          <p className="text-xs text-stone-400">Admin</p>
        </div>

        <nav className="flex-1 px-3 py-4 space-y-1">
          {NAV_LINKS.map(({ href, label, icon }) => {
            const active = pathname === href || (href !== "/admin" && pathname.startsWith(href));
            return (
              <Link
                key={href}
                href={href}
                className={`flex items-center gap-2.5 rounded-xl px-3 py-2.5 text-sm font-medium transition-colors ${
                  active
                    ? "bg-stone-800 text-white"
                    : "text-stone-600 hover:bg-stone-100 hover:text-stone-900"
                }`}
              >
                <span>{icon}</span>
                {label}
              </Link>
            );
          })}
        </nav>

        <div className="border-t border-stone-100 px-3 py-3">
          <button
            type="button"
            onClick={handleLogout}
            disabled={loggingOut}
            className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2.5 text-sm text-stone-500 transition-colors hover:bg-stone-100 hover:text-stone-800 disabled:opacity-50"
          >
            <span>↩</span>
            {loggingOut ? "Signing out…" : "Sign out"}
          </button>
          <Link
            href="/"
            className="mt-1 flex items-center gap-2.5 rounded-xl px-3 py-2.5 text-sm text-stone-400 transition-colors hover:bg-stone-100 hover:text-stone-800"
          >
            <span>⟵</span>
            View site
          </Link>
        </div>
      </aside>

      {/* Main content */}
      <main className="flex-1 overflow-y-auto p-8">{children}</main>
    </div>
  );
}

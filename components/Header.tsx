"use client";

import { useState, useEffect, useRef } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCart } from "@/contexts/CartContext";

type UserInfo = {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
} | null;

export default function Header() {
  const { itemCount } = useCart();
  const router = useRouter();
  const [user, setUser] = useState<UserInfo>(null);
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    fetch("/api/auth/me")
      .then((r) => r.json())
      .then((data: { user: UserInfo }) => setUser(data.user ?? null))
      .catch(() => setUser(null));
  }, []);

  useEffect(() => {
    if (!menuOpen) return;
    function handleClick(e: MouseEvent) {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setMenuOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClick);
    return () => document.removeEventListener("mousedown", handleClick);
  }, [menuOpen]);

  async function handleLogout() {
    await fetch("/api/auth/logout", { method: "POST" });
    setUser(null);
    setMenuOpen(false);
    router.refresh();
  }

  return (
    <header className="sticky top-0 z-50 border-b border-stone-200/80 bg-[#faf7f2]/90 backdrop-blur-md">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-4">
        <Link href="/" className="font-serif text-2xl tracking-tight text-stone-800">
          MomentStack
        </Link>

        <nav className="flex items-center gap-6 text-sm text-stone-600">
          <Link href="/shop" className="transition-colors hover:text-rose-500">
            Shop
          </Link>
          <Link href="/#how-it-works" className="transition-colors hover:text-rose-500">
            How it works
          </Link>
          <Link href="/orders" className="transition-colors hover:text-rose-500">
            Orders
          </Link>

          {/* Auth state */}
          {user ? (
            <div className="relative" ref={menuRef}>
              <button
                type="button"
                onClick={() => setMenuOpen((v) => !v)}
                className="flex items-center gap-1.5 transition-colors hover:text-rose-500"
              >
                <span className="flex h-7 w-7 items-center justify-center rounded-full bg-rose-100 text-xs font-semibold text-rose-600">
                  {(user.firstName[0] ?? "U").toUpperCase()}
                </span>
                <span>{user.firstName}</span>
                <span className="text-[10px] text-stone-400">▾</span>
              </button>

              {menuOpen && (
                <div className="absolute right-0 top-full z-50 mt-2 w-48 overflow-hidden rounded-xl border border-stone-200 bg-white shadow-lg">
                  <div className="border-b border-stone-100 px-4 py-3">
                    <p className="text-xs font-medium text-stone-800">
                      {user.firstName} {user.lastName}
                    </p>
                    <p className="truncate text-[11px] text-stone-400">{user.email}</p>
                  </div>
                  <Link
                    href="/orders"
                    onClick={() => setMenuOpen(false)}
                    className="flex w-full items-center px-4 py-2.5 text-sm text-stone-600 transition-colors hover:bg-stone-50 hover:text-rose-500"
                  >
                    My Orders
                  </Link>
                  <button
                    type="button"
                    onClick={handleLogout}
                    className="flex w-full items-center px-4 py-2.5 text-sm text-stone-600 transition-colors hover:bg-stone-50 hover:text-rose-500"
                  >
                    Sign out
                  </button>
                </div>
              )}
            </div>
          ) : (
            <Link href="/login" className="transition-colors hover:text-rose-500">
              Sign in
            </Link>
          )}

          {/* Cart icon */}
          <Link
            href="/checkout"
            className="relative flex items-center gap-1.5 transition-colors hover:text-rose-500"
            aria-label={`Cart${itemCount > 0 ? `, ${itemCount} item${itemCount !== 1 ? "s" : ""}` : ""}`}
          >
            <svg
              xmlns="http://www.w3.org/2000/svg"
              fill="none"
              viewBox="0 0 24 24"
              strokeWidth={1.5}
              stroke="currentColor"
              className="h-5 w-5"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M15.75 10.5V6a3.75 3.75 0 1 0-7.5 0v4.5m11.356-1.993 1.263 12c.07.665-.45 1.243-1.119 1.243H4.25a1.125 1.125 0 0 1-1.12-1.243l1.264-12A1.125 1.125 0 0 1 5.513 7.5h12.974c.576 0 1.059.435 1.119 1.007Z"
              />
            </svg>
            {itemCount > 0 && (
              <span className="absolute -right-2 -top-2 flex h-4 w-4 items-center justify-center rounded-full bg-rose-500 text-[9px] font-bold text-white">
                {itemCount > 9 ? "9+" : itemCount}
              </span>
            )}
          </Link>

          <Link
            href="/shop"
            className="rounded-full bg-stone-800 px-5 py-2 text-sm text-white transition-colors hover:bg-rose-500"
          >
            Start creating
          </Link>
        </nav>
      </div>
    </header>
  );
}

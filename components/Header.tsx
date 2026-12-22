"use client";

import { useState, useEffect, useRef, Suspense } from "react";
import Link from "next/link";
import { useRouter, usePathname } from "next/navigation";
import { useCart } from "@/contexts/CartContext";

function RouteWatcher({
  onRouteChange,
}: {
  onRouteChange: () => void;
}) {
  const pathname = usePathname();
  useEffect(() => {
    onRouteChange();
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pathname]);
  return null;
}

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
  const [mobileOpen, setMobileOpen] = useState(false);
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

  // Prevent body scroll when mobile menu is open
  useEffect(() => {
    if (mobileOpen) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "";
    }
    return () => { document.body.style.overflow = ""; };
  }, [mobileOpen]);

  async function handleLogout() {
    await fetch("/api/auth/logout", { method: "POST" });
    setUser(null);
    setMenuOpen(false);
    setMobileOpen(false);
    router.refresh();
  }

  return (
    <header className="sticky top-0 z-50 border-b border-stone-200/80 bg-[#faf7f2]/90 backdrop-blur-md">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-4 sm:px-6">
        {/* Logo */}
        <Link
          href="/"
          className="font-serif text-xl tracking-tight text-stone-800 sm:text-2xl"
          onClick={() => setMobileOpen(false)}
        >
          MomentStack
        </Link>

        {/* Desktop nav — hidden on mobile */}
        <nav className="hidden md:flex items-center gap-6 text-sm text-stone-600">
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

        {/* Mobile right side: cart + hamburger */}
        <div className="flex items-center gap-2 md:hidden">
          <Link
            href="/checkout"
            className="relative flex h-9 w-9 items-center justify-center text-stone-600 transition-colors hover:text-rose-500"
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
              <span className="absolute right-0 top-0 flex h-4 w-4 items-center justify-center rounded-full bg-rose-500 text-[9px] font-bold text-white">
                {itemCount > 9 ? "9+" : itemCount}
              </span>
            )}
          </Link>

          <button
            type="button"
            aria-label={mobileOpen ? "Close menu" : "Open menu"}
            aria-expanded={mobileOpen}
            onClick={() => setMobileOpen((v) => !v)}
            className="flex h-9 w-9 items-center justify-center rounded-lg text-stone-600 transition-colors hover:bg-stone-100"
          >
            {mobileOpen ? (
              <svg
                xmlns="http://www.w3.org/2000/svg"
                fill="none"
                viewBox="0 0 24 24"
                strokeWidth={1.5}
                stroke="currentColor"
                className="h-5 w-5"
              >
                <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
              </svg>
            ) : (
              <svg
                xmlns="http://www.w3.org/2000/svg"
                fill="none"
                viewBox="0 0 24 24"
                strokeWidth={1.5}
                stroke="currentColor"
                className="h-5 w-5"
              >
                <path strokeLinecap="round" strokeLinejoin="round" d="M3.75 6.75h16.5M3.75 12h16.5m-16.5 5.25h16.5" />
              </svg>
            )}
          </button>
        </div>
      </div>

      {/* Mobile menu drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 top-[57px] z-40 md:hidden">
          {/* Backdrop */}
          <div
            className="absolute inset-0 bg-black/20 backdrop-blur-sm"
            onClick={() => setMobileOpen(false)}
          />
          {/* Panel */}
          <nav className="relative border-t border-stone-200 bg-[#faf7f2] shadow-xl">
            <div className="px-4 py-3 space-y-1">
              <Link
                href="/shop"
                className="flex items-center rounded-xl px-4 py-3 text-sm font-medium text-stone-700 transition-colors hover:bg-stone-100 hover:text-rose-500"
              >
                Shop
              </Link>
              <Link
                href="/#how-it-works"
                className="flex items-center rounded-xl px-4 py-3 text-sm font-medium text-stone-700 transition-colors hover:bg-stone-100 hover:text-rose-500"
              >
                How it works
              </Link>
              <Link
                href="/orders"
                className="flex items-center rounded-xl px-4 py-3 text-sm font-medium text-stone-700 transition-colors hover:bg-stone-100 hover:text-rose-500"
              >
                Orders
              </Link>

              <div className="border-t border-stone-100 my-1" />

              {user ? (
                <>
                  <div className="flex items-center gap-3 px-4 py-3">
                    <span className="flex h-9 w-9 flex-shrink-0 items-center justify-center rounded-full bg-rose-100 text-sm font-semibold text-rose-600">
                      {(user.firstName[0] ?? "U").toUpperCase()}
                    </span>
                    <div className="min-w-0">
                      <p className="text-sm font-medium text-stone-800">
                        {user.firstName} {user.lastName}
                      </p>
                      <p className="truncate text-xs text-stone-400">{user.email}</p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={handleLogout}
                    className="flex w-full items-center rounded-xl px-4 py-3 text-sm font-medium text-stone-700 transition-colors hover:bg-stone-100 hover:text-rose-500"
                  >
                    Sign out
                  </button>
                </>
              ) : (
                <Link
                  href="/login"
                  className="flex items-center rounded-xl px-4 py-3 text-sm font-medium text-stone-700 transition-colors hover:bg-stone-100 hover:text-rose-500"
                >
                  Sign in
                </Link>
              )}

              <div className="border-t border-stone-100 pt-2 mt-1">
                <Link
                  href="/shop"
                  className="block w-full rounded-full bg-stone-800 px-5 py-3 text-center text-sm font-medium text-white transition-colors hover:bg-rose-500"
                >
                  Start creating
                </Link>
              </div>
            </div>
          </nav>
        </div>
      )}

      <Suspense fallback={null}>
        <RouteWatcher
          onRouteChange={() => {
            setMobileOpen(false);
            setMenuOpen(false);
          }}
        />
      </Suspense>
    </header>
  );
}

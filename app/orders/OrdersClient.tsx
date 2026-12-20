"use client";

import { useState, useEffect, useRef, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import Header from "@/components/Header";

type OrderSummary = {
  id: string;
  created_at: string;
  status: string;
  total: number;
  currency: string;
  estimated_delivery: string | null;
  tracking_number: string | null;
};

const STATUS_LABELS: Record<string, string> = {
  awaiting_payment:             "Awaiting payment",
  pending_payment:              "Awaiting payment",
  payment_verification_pending: "Verifying payment",
  payment_confirmed:            "Payment confirmed",
  processing:                   "Processing",
  printing:                     "Printing",
  shipped:                      "Shipped",
  delivered:                    "Delivered",
  cancelled:                    "Cancelled",
};

const STATUS_COLORS: Record<string, string> = {
  awaiting_payment:             "bg-amber-100 text-amber-700",
  pending_payment:              "bg-amber-100 text-amber-700",
  payment_verification_pending: "bg-orange-100 text-orange-700",
  payment_confirmed:            "bg-blue-100 text-blue-700",
  processing:                   "bg-sky-100 text-sky-700",
  printing:                     "bg-violet-100 text-violet-700",
  shipped:                      "bg-emerald-100 text-emerald-700",
  delivered:                    "bg-green-100 text-green-700",
  cancelled:                    "bg-stone-100 text-stone-500",
};

export default function OrdersClient() {
  const router = useRouter();
  const [loggedIn, setLoggedIn] = useState<boolean | null>(null);
  const [orders, setOrders]     = useState<OrderSummary[]>([]);
  const [loading, setLoading]   = useState(true);

  // Lookup form state (for guests)
  const [lookupId, setLookupId] = useState("");
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    fetch("/api/auth/me")
      .then((r) => r.json())
      .then((data) => {
        if (data.user) {
          setLoggedIn(true);
          return fetch("/api/orders")
            .then((r) => r.json())
            .then((d) => { setOrders(d.orders ?? []); setLoading(false); });
        } else {
          setLoggedIn(false);
          setLoading(false);
        }
      })
      .catch(() => { setLoggedIn(false); setLoading(false); });
  }, []);

  function handleLookup(e: FormEvent) {
    e.preventDefault();
    const id = lookupId.trim().toUpperCase();
    if (!id) { inputRef.current?.focus(); return; }
    router.push(`/orders/${id}`);
  }

  return (
    <div className="flex min-h-screen flex-col bg-[#faf7f2] text-stone-800">
      <Header />
      <main className="flex flex-1 justify-center px-4 py-12">
        <div className="w-full max-w-lg space-y-6">
          <h1 className="font-serif text-3xl text-stone-800">My Orders</h1>

          {/* Loading */}
          {loading && (
            <div className="flex items-center gap-3 py-8 text-sm text-stone-400">
              <span className="inline-block h-4 w-4 animate-spin rounded-full border-2 border-stone-300 border-t-stone-700" />
              Loading…
            </div>
          )}

          {/* Logged-in: order list */}
          {!loading && loggedIn && orders.length > 0 && (
            <div className="space-y-3">
              {orders.map((o) => (
                <Link
                  key={o.id}
                  href={`/orders/${o.id}`}
                  className="block rounded-2xl border border-stone-200 bg-white px-5 py-4 transition-shadow hover:shadow-md"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <p className="font-mono text-sm font-semibold text-stone-800">{o.id}</p>
                      <p className="mt-0.5 text-xs text-stone-400">
                        {new Date(o.created_at).toLocaleDateString("en-CA", { year: "numeric", month: "long", day: "numeric" })}
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="font-semibold text-stone-800">{o.currency} ${o.total.toFixed(2)}</p>
                      <span className={`mt-1 inline-block rounded-full px-2 py-0.5 text-[11px] font-medium ${STATUS_COLORS[o.status] ?? "bg-stone-100 text-stone-500"}`}>
                        {STATUS_LABELS[o.status] ?? o.status}
                      </span>
                    </div>
                  </div>
                  {o.tracking_number && (
                    <p className="mt-2 text-xs text-emerald-600">Tracking: {o.tracking_number}</p>
                  )}
                  {o.estimated_delivery && !o.tracking_number && (
                    <p className="mt-2 text-xs text-stone-400">Est. delivery: {o.estimated_delivery}</p>
                  )}
                </Link>
              ))}
            </div>
          )}

          {!loading && loggedIn && orders.length === 0 && (
            <div className="rounded-2xl border border-stone-100 bg-white py-16 text-center">
              <p className="text-3xl">📦</p>
              <p className="mt-3 font-serif text-lg text-stone-700">No orders yet</p>
              <Link href="/shop" className="mt-4 inline-block rounded-full bg-stone-800 px-6 py-2.5 text-sm font-medium text-white transition-colors hover:bg-rose-500">
                Start shopping
              </Link>
            </div>
          )}

          {/* Guest: order lookup form */}
          {!loading && loggedIn === false && (
            <div className="space-y-4">
              <p className="text-sm text-stone-500">
                Sign in to see all your orders, or enter your order number below to track a specific order.
              </p>
              <div className="flex gap-3">
                <Link href="/login?redirect=/orders" className="rounded-full bg-stone-800 px-5 py-2.5 text-sm font-medium text-white transition-colors hover:bg-rose-500">
                  Sign in
                </Link>
                <Link href="/register?redirect=/orders" className="rounded-full border border-stone-200 px-5 py-2.5 text-sm font-medium text-stone-700 transition-colors hover:border-rose-300 hover:text-rose-500">
                  Create account
                </Link>
              </div>

              <div className="rounded-2xl border border-stone-200 bg-white px-6 py-5">
                <p className="mb-3 font-medium text-stone-800">Track an order</p>
                <form onSubmit={handleLookup} className="flex gap-2">
                  <input
                    ref={inputRef}
                    type="text"
                    value={lookupId}
                    onChange={(e) => setLookupId(e.target.value)}
                    placeholder="e.g. LK-20261220-8562"
                    className="flex-1 rounded-xl border border-stone-200 px-4 py-2.5 text-sm text-stone-800 outline-none focus:border-rose-400 focus:ring-2 focus:ring-rose-100"
                  />
                  <button
                    type="submit"
                    className="rounded-full bg-rose-500 px-5 py-2.5 text-sm font-medium text-white transition-colors hover:bg-rose-600"
                  >
                    Track
                  </button>
                </form>
              </div>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}

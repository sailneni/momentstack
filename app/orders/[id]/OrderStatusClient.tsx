"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import Header from "@/components/Header";

type OrderStatus =
  | "awaiting_payment"
  | "pending_payment"
  | "payment_verification_pending"
  | "payment_confirmed"
  | "processing"
  | "printing"
  | "shipped"
  | "delivered"
  | "cancelled";

type OrderData = {
  id: string;
  status: OrderStatus;
  created_at: string;
  total: number;
  currency: string;
  estimated_delivery: string | null;
  tracking_number: string | null;
};

const STATUS_STEPS: { status: OrderStatus[]; label: string; icon: string }[] = [
  { status: ["awaiting_payment", "pending_payment", "payment_verification_pending"], label: "Payment received", icon: "💳" },
  { status: ["payment_confirmed"], label: "Payment confirmed", icon: "✓" },
  { status: ["processing", "printing"], label: "Being prepared", icon: "🖨" },
  { status: ["shipped"], label: "Shipped", icon: "📦" },
  { status: ["delivered"], label: "Delivered", icon: "🏠" },
];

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

function getStepIndex(status: string): number {
  for (let i = 0; i < STATUS_STEPS.length; i++) {
    if ((STATUS_STEPS[i].status as string[]).includes(status)) return i;
  }
  return 0;
}

export default function OrderStatusClient({ id }: { id: string }) {
  const [order, setOrder] = useState<OrderData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    fetch(`/api/orders/${id}`)
      .then((r) => {
        if (!r.ok) throw new Error("Order not found.");
        return r.json();
      })
      .then((data) => { setOrder(data); setLoading(false); })
      .catch((e) => { setError(e.message); setLoading(false); });
  }, [id]);

  const trackingUrl = order?.tracking_number
    ? `https://www.canadapost-postescanada.ca/track-reperage/en#/search?searchFor=${order.tracking_number}`
    : null;

  const stepIdx = order ? getStepIndex(order.status) : 0;
  const isCancelled = order?.status === "cancelled";

  return (
    <div className="flex min-h-screen flex-col bg-[#faf7f2] text-stone-800">
      <Header />
      <main className="flex flex-1 justify-center px-4 py-12">
        <div className="w-full max-w-lg space-y-6">
          <div>
            <Link href="/shop" className="text-sm text-stone-400 hover:text-stone-700 transition-colors">← Back to shop</Link>
            <h1 className="mt-3 font-serif text-2xl text-stone-800">Order status</h1>
            <p className="mt-1 text-sm text-stone-500 font-mono">{id}</p>
          </div>

          {loading && (
            <div className="flex items-center gap-3 rounded-2xl border border-stone-100 bg-white px-6 py-8">
              <span className="inline-block h-5 w-5 animate-spin rounded-full border-2 border-stone-300 border-t-stone-700" />
              <span className="text-sm text-stone-500">Loading order…</span>
            </div>
          )}

          {error && (
            <div className="rounded-2xl border border-rose-200 bg-rose-50 px-6 py-5 text-sm text-rose-700">
              {error} — double-check your order number or <Link href="/shop" className="underline">return to shop</Link>.
            </div>
          )}

          {order && !isCancelled && (
            <>
              {/* Progress tracker */}
              <div className="rounded-2xl border border-stone-200 bg-white px-6 py-5">
                <p className="mb-4 text-xs font-semibold uppercase tracking-widest text-stone-400">Order progress</p>
                <div className="space-y-3">
                  {STATUS_STEPS.map((step, i) => {
                    const done   = i < stepIdx;
                    const active = i === stepIdx;
                    return (
                      <div key={i} className="flex items-center gap-3">
                        <span className={`flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-full text-sm transition-colors ${done ? "bg-emerald-500 text-white" : active ? "bg-rose-100 text-rose-500 ring-2 ring-rose-300" : "bg-stone-100 text-stone-300"}`}>
                          {done ? "✓" : step.icon}
                        </span>
                        <span className={`text-sm ${active ? "font-semibold text-stone-800" : done ? "text-stone-500" : "text-stone-300"}`}>
                          {step.label}
                        </span>
                        {active && (
                          <span className="ml-auto rounded-full bg-rose-100 px-2.5 py-0.5 text-xs font-medium text-rose-600">
                            {STATUS_LABELS[order.status]}
                          </span>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Estimated delivery */}
              {order.estimated_delivery && (
                <div className="rounded-2xl border border-stone-200 bg-white px-6 py-4 flex items-center gap-3">
                  <span className="text-2xl">🗓</span>
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-widest text-stone-400">Estimated delivery</p>
                    <p className="mt-0.5 text-sm font-medium text-stone-800">{order.estimated_delivery}</p>
                  </div>
                </div>
              )}

              {/* Tracking */}
              {order.tracking_number && (
                <div className="rounded-2xl border border-stone-200 bg-white px-6 py-4">
                  <p className="text-xs font-semibold uppercase tracking-widest text-stone-400">Tracking</p>
                  <p className="mt-1 font-mono text-sm text-stone-800">{order.tracking_number}</p>
                  {trackingUrl && (
                    <a
                      href={trackingUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="mt-3 inline-flex items-center gap-2 rounded-full bg-stone-800 px-5 py-2 text-sm font-medium text-white transition-colors hover:bg-rose-500"
                    >
                      Track your package →
                    </a>
                  )}
                </div>
              )}

              {/* Not yet shipped message */}
              {!order.tracking_number && stepIdx < 3 && (
                <div className="rounded-2xl border border-stone-100 bg-stone-50 px-6 py-4 text-sm text-stone-500">
                  Tracking information will appear here once your order has been shipped.
                </div>
              )}

              {/* Order total */}
              <div className="rounded-2xl border border-stone-100 bg-stone-50 px-6 py-4 flex justify-between text-sm">
                <span className="text-stone-500">Order total</span>
                <span className="font-semibold text-stone-800">{order.currency} ${order.total?.toFixed(2)}</span>
              </div>
            </>
          )}

          {order && isCancelled && (
            <div className="rounded-2xl border border-stone-200 bg-white px-6 py-5 text-center space-y-2">
              <p className="text-2xl">❌</p>
              <p className="font-semibold text-stone-800">This order was cancelled.</p>
              <p className="text-sm text-stone-500">If you have questions, please contact us.</p>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}

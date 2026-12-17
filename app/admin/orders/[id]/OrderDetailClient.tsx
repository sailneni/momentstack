"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import type { DbOrder } from "@/lib/db";

const STATUS_OPTIONS = [
  { value: "pending_payment",   label: "Pending payment" },
  { value: "payment_confirmed", label: "Payment confirmed" },
  { value: "processing",        label: "Processing" },
  { value: "printing",          label: "Printing" },
  { value: "shipped",           label: "Shipped" },
  { value: "delivered",         label: "Delivered" },
  { value: "cancelled",         label: "Cancelled" },
];

const STATUS_COLORS: Record<string, string> = {
  pending_payment:    "bg-amber-100 text-amber-700",
  payment_confirmed:  "bg-blue-100 text-blue-700",
  processing:         "bg-sky-100 text-sky-700",
  printing:           "bg-violet-100 text-violet-700",
  shipped:            "bg-emerald-100 text-emerald-700",
  delivered:          "bg-green-100 text-green-700",
  cancelled:          "bg-stone-100 text-stone-500",
};

function InfoRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex gap-3 py-1.5 text-sm">
      <span className="w-32 flex-shrink-0 text-stone-400">{label}</span>
      <span className="text-stone-800">{value || "—"}</span>
    </div>
  );
}

export default function OrderDetailClient({ order: initialOrder }: { order: DbOrder }) {
  const router = useRouter();
  const [order, setOrder] = useState(initialOrder);
  const [status, setStatus] = useState(initialOrder.status);
  const [trackingNumber, setTrackingNumber] = useState(initialOrder.tracking_number ?? "");
  const [notes, setNotes] = useState(initialOrder.notes ?? "");
  const [saving, setSaving] = useState(false);
  const [saveMsg, setSaveMsg] = useState("");

  async function handleSave() {
    setSaving(true);
    setSaveMsg("");
    try {
      const res = await fetch(`/api/admin/orders/${order.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status, trackingNumber, notes }),
      });
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        throw new Error(data.error ?? "Save failed.");
      }
      const { order: updated } = await res.json();
      setOrder(updated);
      setSaveMsg("Saved.");
      router.refresh();
    } catch (err) {
      setSaveMsg(err instanceof Error ? err.message : "Save failed.");
    } finally {
      setSaving(false);
      setTimeout(() => setSaveMsg(""), 3000);
    }
  }

  const statusCls = STATUS_COLORS[order.status] ?? "bg-stone-100 text-stone-500";
  const customerName = `${order.customer?.firstName ?? ""} ${order.customer?.lastName ?? ""}`.trim();
  const shippingAddr = [
    order.shipping?.address,
    `${order.shipping?.city}, ${order.shipping?.province}`,
    order.shipping?.postalCode,
    "Canada",
  ].filter(Boolean).join(", ");

  return (
    <div>
      <div className="mb-6 flex flex-wrap items-center gap-3">
        <Link href="/admin/orders" className="text-sm text-stone-400 transition-colors hover:text-stone-700">
          ← Orders
        </Link>
        <span className="text-stone-200">|</span>
        <h1 className="font-serif text-2xl text-stone-800">{order.id}</h1>
        <span className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium capitalize ${statusCls}`}>
          {order.status.replace(/_/g, " ")}
        </span>
        {order.status === "pending_payment" && (
          <button
            type="button"
            disabled={saving}
            onClick={async () => {
              setSaving(true);
              setSaveMsg("");
              try {
                const res = await fetch(`/api/admin/orders/${order.id}`, {
                  method: "PATCH",
                  headers: { "Content-Type": "application/json" },
                  body: JSON.stringify({ status: "payment_confirmed", trackingNumber, notes }),
                });
                if (!res.ok) throw new Error("Save failed.");
                const { order: updated } = await res.json();
                setOrder(updated);
                setStatus("payment_confirmed");
                setSaveMsg("Marked as paid.");
                router.refresh();
              } catch (err) {
                setSaveMsg(err instanceof Error ? err.message : "Save failed.");
              } finally {
                setSaving(false);
                setTimeout(() => setSaveMsg(""), 3000);
              }
            }}
            className="ml-2 rounded-full bg-emerald-500 px-4 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-emerald-600 disabled:opacity-50"
          >
            ✓ Mark as paid
          </button>
        )}
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        {/* Left: order details */}
        <div className="space-y-5 lg:col-span-2">

          {/* Items */}
          <div className="rounded-2xl border border-stone-200 bg-white">
            <div className="border-b border-stone-100 px-5 py-4">
              <h2 className="font-medium text-stone-800">Items</h2>
            </div>
            <div className="divide-y divide-stone-50 px-5">
              {order.items?.map((item, i) => (
                <div key={i} className="py-4">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <p className="font-medium text-stone-800">
                        {item.productName} × {item.quantity}
                      </p>
                      {item.templateName && (
                        <p className="mt-0.5 text-sm text-stone-500">Design: {item.templateName}</p>
                      )}
                    </div>
                    <span className="font-medium text-stone-800">
                      CAD ${(item.total ?? 0).toFixed(2)}
                    </span>
                  </div>
                </div>
              ))}
              {(!order.items || order.items.length === 0) && (
                <p className="py-4 text-sm text-stone-400">No items recorded.</p>
              )}
            </div>
          </div>

          {/* Customer */}
          <div className="rounded-2xl border border-stone-200 bg-white px-5 py-4">
            <h2 className="mb-3 font-medium text-stone-800">Customer</h2>
            <InfoRow label="Name" value={customerName} />
            <InfoRow label="Email" value={order.customer?.email ?? ""} />
            <InfoRow label="Phone" value={order.customer?.phone ?? ""} />
          </div>

          {/* Shipping */}
          <div className="rounded-2xl border border-stone-200 bg-white px-5 py-4">
            <h2 className="mb-3 font-medium text-stone-800">Shipping</h2>
            <InfoRow label="Method" value={order.shipping_method ?? ""} />
            <InfoRow label="Address" value={shippingAddr} />
            {order.tracking_number && (
              <InfoRow label="Tracking #" value={order.tracking_number} />
            )}
          </div>
        </div>

        {/* Right: summary + admin actions */}
        <div className="space-y-5">
          {/* Financial summary */}
          <div className="rounded-2xl border border-stone-200 bg-white px-5 py-4">
            <h2 className="mb-3 font-medium text-stone-800">Order total</h2>
            <div className="space-y-1 text-sm">
              <div className="flex justify-between text-stone-500">
                <span>Subtotal</span>
                <span>CAD ${(order.pricing?.subtotal ?? 0).toFixed(2)}</span>
              </div>
              <div className="flex justify-between text-stone-500">
                <span>Shipping</span>
                <span>CAD ${(order.pricing?.shipping ?? 0).toFixed(2)}</span>
              </div>
              <div className="flex justify-between text-stone-500">
                <span>Tax</span>
                <span>CAD ${(order.pricing?.tax ?? 0).toFixed(2)}</span>
              </div>
              <div className="flex justify-between border-t border-stone-100 pt-2 font-semibold text-stone-800">
                <span>Total</span>
                <span>CAD ${(order.pricing?.total ?? 0).toFixed(2)}</span>
              </div>
            </div>
          </div>

          {/* Admin controls */}
          <div className="space-y-4 rounded-2xl border border-stone-200 bg-white px-5 py-4">
            <h2 className="font-medium text-stone-800">Update order</h2>

            <div>
              <label className="mb-1 block text-xs font-medium text-stone-500">Status</label>
              <select
                value={status}
                onChange={(e) => setStatus(e.target.value)}
                className="w-full rounded-xl border border-stone-200 px-3 py-2 text-sm text-stone-800 outline-none focus:border-stone-500 focus:ring-2 focus:ring-stone-100"
              >
                {STATUS_OPTIONS.map((o) => (
                  <option key={o.value} value={o.value}>{o.label}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="mb-1 block text-xs font-medium text-stone-500">Tracking number</label>
              <input
                type="text"
                value={trackingNumber}
                onChange={(e) => setTrackingNumber(e.target.value)}
                placeholder="Canada Post or courier tracking #"
                className="w-full rounded-xl border border-stone-200 px-3 py-2 text-sm text-stone-800 outline-none focus:border-stone-500 focus:ring-2 focus:ring-stone-100"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-medium text-stone-500">Notes</label>
              <textarea
                rows={3}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Internal notes…"
                className="w-full resize-none rounded-xl border border-stone-200 px-3 py-2 text-sm text-stone-800 outline-none focus:border-stone-500 focus:ring-2 focus:ring-stone-100"
              />
            </div>

            <button
              type="button"
              onClick={handleSave}
              disabled={saving}
              className="w-full rounded-full bg-stone-800 py-2.5 text-sm font-medium text-white transition-colors hover:bg-stone-700 disabled:opacity-50"
            >
              {saving ? "Saving…" : "Save changes"}
            </button>

            {saveMsg && (
              <p className={`text-center text-sm ${saveMsg === "Saved." ? "text-emerald-600" : "text-rose-600"}`}>
                {saveMsg}
              </p>
            )}
          </div>

          {/* File request reminder */}
          <div className="rounded-2xl border border-amber-100 bg-amber-50 px-5 py-4 text-sm text-amber-800">
            <p className="font-medium">Files needed</p>
            <p className="mt-1 text-xs">
              Request print-ready PDFs from the customer via email: orders@littlekeepsakes.ca
            </p>
            <p className="mt-1 text-xs">
              Reference order <strong>{order.id}</strong>.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

"use client";

import { useState, useEffect, useCallback } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import type { DbOrder } from "@/lib/db";
import type { R2File } from "@/lib/r2";

const STATUS_OPTIONS = [
  { value: "awaiting_payment",             label: "Awaiting payment" },
  { value: "payment_verification_pending", label: "Payment verification pending" },
  { value: "payment_confirmed",            label: "Payment confirmed" },
  { value: "payment_rejected",             label: "Payment rejected" },
  { value: "processing",                   label: "Processing" },
  { value: "printing",                     label: "Printing" },
  { value: "shipped",                      label: "Shipped" },
  { value: "delivered",                    label: "Delivered" },
  { value: "cancelled",                    label: "Cancelled" },
];

const STATUS_COLORS: Record<string, string> = {
  awaiting_payment:             "bg-amber-100 text-amber-700",
  pending_payment:              "bg-amber-100 text-amber-700",
  payment_verification_pending: "bg-orange-100 text-orange-700",
  payment_confirmed:            "bg-blue-100 text-blue-700",
  payment_rejected:             "bg-rose-100 text-rose-700",
  processing:                   "bg-sky-100 text-sky-700",
  printing:                     "bg-violet-100 text-violet-700",
  shipped:                      "bg-emerald-100 text-emerald-700",
  delivered:                    "bg-green-100 text-green-700",
  cancelled:                    "bg-stone-100 text-stone-500",
};

function InfoRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex gap-3 py-1.5 text-sm">
      <span className="w-36 flex-shrink-0 text-stone-400">{label}</span>
      <span className="text-stone-800">{value || "—"}</span>
    </div>
  );
}

function FilesPanel({ orderId, orderStatus }: { orderId: string; orderStatus: string }) {
  const [files, setFiles]       = useState<R2File[]>([]);
  const [loading, setLoading]   = useState(true);
  const [deleting, setDeleting] = useState(false);
  const [msg, setMsg]           = useState("");

  const loadFiles = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch(`/api/upload?orderId=${orderId}`);
      if (res.ok) {
        const data = await res.json();
        setFiles(data.files ?? []);
      }
    } catch { /* ignore */ }
    setLoading(false);
  }, [orderId]);

  useEffect(() => { loadFiles(); }, [loadFiles]);

  async function handleDelete() {
    if (!confirm("Delete all uploaded files for this order from Cloudflare R2? This cannot be undone.")) return;
    setDeleting(true);
    try {
      const res = await fetch(`/api/upload?orderId=${orderId}`, { method: "DELETE" });
      if (res.ok) {
        const data = await res.json();
        setMsg(`Deleted ${data.deleted} file${data.deleted !== 1 ? "s" : ""}.`);
        setFiles([]);
      } else {
        setMsg("Delete failed.");
      }
    } catch { setMsg("Delete failed."); }
    setDeleting(false);
    setTimeout(() => setMsg(""), 4000);
  }

  const canDelete = files.length > 0 && ["shipped", "delivered"].includes(orderStatus);

  return (
    <div className="rounded-2xl border border-stone-200 bg-white px-5 py-4">
      <div className="flex items-center justify-between">
        <h2 className="font-medium text-stone-800">Uploaded files</h2>
        <span className="rounded-full bg-sky-100 px-2.5 py-0.5 text-xs font-medium text-sky-700">R2</span>
      </div>

      {loading ? (
        <p className="mt-3 text-sm text-stone-400">Loading…</p>
      ) : files.length === 0 ? (
        <p className="mt-3 text-sm text-stone-400">No files uploaded yet.</p>
      ) : (
        <div className="mt-3 space-y-2">
          {files.map((f) => (
            <div key={f.key} className="flex items-center justify-between gap-2 rounded-xl bg-stone-50 px-3 py-2 text-sm">
              <div className="min-w-0">
                <p className="truncate font-medium text-stone-800">{f.filename}</p>
                <p className="text-xs text-stone-400">
                  {(f.size / 1024).toFixed(0)} KB · {new Date(f.lastModified).toLocaleDateString("en-CA")}
                </p>
              </div>
              <a
                href={f.url}
                target="_blank"
                rel="noopener noreferrer"
                className="flex-shrink-0 rounded-lg bg-stone-800 px-3 py-1 text-xs font-medium text-white hover:bg-rose-500 transition-colors"
              >
                Download
              </a>
            </div>
          ))}
        </div>
      )}

      {msg && <p className="mt-2 text-xs text-stone-500">{msg}</p>}

      {canDelete && (
        <button
          type="button"
          onClick={handleDelete}
          disabled={deleting}
          className="mt-3 rounded-full border border-rose-200 px-4 py-1.5 text-xs font-medium text-rose-600 transition-colors hover:bg-rose-50 disabled:opacity-50"
        >
          {deleting ? "Deleting…" : "Delete files from R2"}
        </button>
      )}
      {files.length > 0 && !canDelete && (
        <p className="mt-2 text-xs text-stone-400">Files will be deletable once the order is shipped.</p>
      )}
    </div>
  );
}

export default function OrderDetailClient({ order: initialOrder }: { order: DbOrder }) {
  const router = useRouter();
  const [order, setOrder]               = useState(initialOrder);
  const [status, setStatus]             = useState(initialOrder.status);
  const [trackingNumber, setTracking]   = useState(initialOrder.tracking_number ?? "");
  const [notes, setNotes]               = useState(initialOrder.notes ?? "");
  const [saving, setSaving]             = useState(false);
  const [saveMsg, setSaveMsg]           = useState("");
  const [creatingShipment, setCreatingShipment] = useState(false);
  const [shipmentMsg, setShipmentMsg]           = useState("");

  async function patch(body: object, successMsg = "Saved.") {
    setSaving(true);
    setSaveMsg("");
    try {
      const res = await fetch(`/api/admin/orders/${order.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        throw new Error(data.error ?? "Save failed.");
      }
      const { order: updated } = await res.json();
      setOrder(updated);
      setStatus(updated.status);
      setSaveMsg(successMsg);
      router.refresh();
    } catch (err) {
      setSaveMsg(err instanceof Error ? err.message : "Save failed.");
    } finally {
      setSaving(false);
      setTimeout(() => setSaveMsg(""), 4000);
    }
  }

  async function createShipment() {
    if (!confirm("This will purchase a shipping label and mark the order as shipped. Continue?")) return;
    setCreatingShipment(true);
    setShipmentMsg("");
    try {
      const res = await fetch(`/api/admin/orders/${order.id}/shipment`, { method: "POST" });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "Failed to create shipment.");
      setShipmentMsg(`Shipment created. Tracking: ${data.tracking_number ?? "pending"}`);
      router.refresh();
      const updated = await fetch(`/api/admin/orders/${order.id}`).then((r) => r.json()).catch(() => null);
      if (updated?.order) { setOrder(updated.order); setStatus(updated.order.status); setTracking(updated.order.tracking_number ?? ""); }
    } catch (err) {
      setShipmentMsg(err instanceof Error ? err.message : "Failed to create shipment.");
    } finally {
      setCreatingShipment(false);
      setTimeout(() => setShipmentMsg(""), 8000);
    }
  }

  const statusCls    = STATUS_COLORS[order.status] ?? "bg-stone-100 text-stone-500";
  const customerName = `${order.customer?.firstName ?? ""} ${order.customer?.lastName ?? ""}`.trim();
  const shippingAddr = [order.shipping?.address, `${order.shipping?.city}, ${order.shipping?.province}`, order.shipping?.postalCode, "Canada"].filter(Boolean).join(", ");
  const isPending    = ["awaiting_payment", "pending_payment", "payment_verification_pending"].includes(order.status);

  return (
    <div>
      {/* Header */}
      <div className="mb-6 flex flex-wrap items-center gap-3">
        <Link href="/admin/orders" className="text-sm text-stone-400 transition-colors hover:text-stone-700">← Orders</Link>
        <span className="text-stone-200">|</span>
        <h1 className="font-serif text-2xl text-stone-800">{order.id}</h1>
        <span className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium capitalize ${statusCls}`}>
          {order.status.replace(/_/g, " ")}
        </span>
      </div>

      {/* Payment verification banner */}
      {order.status === "payment_verification_pending" && (
        <div className="mb-6 rounded-2xl border border-orange-200 bg-orange-50 px-6 py-5">
          <p className="font-semibold text-orange-900">Payment verification required</p>
          <p className="mt-1 text-sm text-orange-700">
            The customer has indicated they sent an Interac e-Transfer. Please check your bank account for a transfer of{" "}
            <strong>CAD ${(order.pricing?.total ?? 0).toFixed(2)}</strong> with memo <strong>{order.id}</strong>.
          </p>
          <div className="mt-4 flex flex-wrap gap-3">
            <button
              type="button"
              disabled={saving}
              onClick={() => patch({ action: "confirm_payment" }, "Payment confirmed.")}
              className="rounded-full bg-emerald-500 px-5 py-2 text-sm font-semibold text-white transition-colors hover:bg-emerald-600 disabled:opacity-50"
            >
              ✓ Confirm payment received
            </button>
            <button
              type="button"
              disabled={saving}
              onClick={() => patch({ action: "reject_payment" }, "Payment rejected.")}
              className="rounded-full border border-rose-300 px-5 py-2 text-sm font-medium text-rose-700 transition-colors hover:bg-rose-50 disabled:opacity-50"
            >
              ✗ Reject payment
            </button>
          </div>
          {saveMsg && <p className="mt-2 text-sm text-orange-800">{saveMsg}</p>}
        </div>
      )}

      {/* Awaiting payment banner */}
      {["awaiting_payment", "pending_payment"].includes(order.status) && (
        <div className="mb-6 rounded-2xl border border-amber-200 bg-amber-50 px-6 py-4">
          <p className="text-sm font-semibold text-amber-900">Awaiting Interac e-Transfer</p>
          <p className="mt-1 text-xs text-amber-700">Customer has not yet indicated they sent the payment.</p>
          <button
            type="button"
            disabled={saving}
            onClick={() => patch({ action: "confirm_payment" }, "Payment confirmed.")}
            className="mt-3 rounded-full bg-emerald-500 px-4 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-emerald-600 disabled:opacity-50"
          >
            Mark as paid (manual)
          </button>
        </div>
      )}

      <div className="grid gap-6 lg:grid-cols-3">
        {/* Left */}
        <div className="space-y-5 lg:col-span-2">
          {/* Items */}
          <div className="rounded-2xl border border-stone-200 bg-white">
            <div className="border-b border-stone-100 px-5 py-4"><h2 className="font-medium text-stone-800">Items</h2></div>
            <div className="divide-y divide-stone-50 px-5">
              {order.items?.map((item, i) => (
                <div key={i} className="py-4">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <p className="font-medium text-stone-800">{item.productName} × {item.quantity}</p>
                      {item.templateName && <p className="mt-0.5 text-sm text-stone-500">Design: {item.templateName}</p>}
                    </div>
                    <span className="font-medium text-stone-800">CAD ${(item.total ?? 0).toFixed(2)}</span>
                  </div>
                </div>
              ))}
              {(!order.items || order.items.length === 0) && <p className="py-4 text-sm text-stone-400">No items recorded.</p>}
            </div>
          </div>

          {/* Uploaded files */}
          <FilesPanel orderId={order.id} orderStatus={order.status} />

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
            {order.shipping?.origin && (
              <InfoRow
                label="Origin"
                value={[
                  order.shipping.origin.address,
                  `${order.shipping.origin.city}, ${order.shipping.origin.province}`,
                  order.shipping.origin.postalCode,
                  order.shipping.origin.country,
                ].filter(Boolean).join(", ")}
              />
            )}
            <InfoRow label="Destination" value={shippingAddr} />
            {order.shipping?.package && (
              <InfoRow
                label="Package"
                value={`${order.shipping.package.weight_g}g · ${order.shipping.package.length_cm}×${order.shipping.package.width_cm}×${order.shipping.package.height_cm} cm (${order.shipping.package.type})`}
              />
            )}
            {order.shipping?.estimated_delivery && (
              <InfoRow label="Est. delivery" value={order.shipping.estimated_delivery} />
            )}
            <InfoRow label="Quoted cost" value={order.pricing?.shipping ? `CAD $${order.pricing.shipping.toFixed(2)}` : "—"} />
            {order.shipping_actual_cost != null && (
              <InfoRow label="Actual cost" value={`CAD $${Number(order.shipping_actual_cost).toFixed(2)}`} />
            )}
            {order.shipping_provider_ref && (
              <InfoRow label="Shipment ref" value={order.shipping_provider_ref} />
            )}
            {order.tracking_number && <InfoRow label="Tracking #" value={order.tracking_number} />}
            {order.shipping_label_url && (
              <div className="flex gap-3 py-1.5 text-sm">
                <span className="w-36 flex-shrink-0 text-stone-400">Shipping label</span>
                <a href={order.shipping_label_url} target="_blank" rel="noopener noreferrer"
                  className="text-rose-500 underline hover:text-rose-700">Download label</a>
              </div>
            )}
          </div>

          {/* Payment details */}
          {(order.payment_verified_at || order.payment_method) && (
            <div className="rounded-2xl border border-stone-200 bg-white px-5 py-4">
              <h2 className="mb-3 font-medium text-stone-800">Payment</h2>
              <InfoRow label="Method" value={order.payment_method ?? "interac"} />
              {order.payment_verified_at && (
                <InfoRow label="Verified at" value={new Date(order.payment_verified_at).toLocaleString("en-CA")} />
              )}
              {order.payment_verified_by && (
                <InfoRow label="Verified by" value={order.payment_verified_by} />
              )}
            </div>
          )}
        </div>

        {/* Right */}
        <div className="space-y-5">
          {/* Financial summary */}
          <div className="rounded-2xl border border-stone-200 bg-white px-5 py-4">
            <h2 className="mb-3 font-medium text-stone-800">Order total</h2>
            <div className="space-y-1 text-sm">
              <div className="flex justify-between text-stone-500"><span>Subtotal</span><span>CAD ${(order.pricing?.subtotal ?? 0).toFixed(2)}</span></div>
              <div className="flex justify-between text-stone-500"><span>Shipping</span><span>CAD ${(order.pricing?.shipping ?? 0).toFixed(2)}</span></div>
              <div className="flex justify-between text-stone-500"><span>Tax</span><span>CAD ${(order.pricing?.tax ?? 0).toFixed(2)}</span></div>
              <div className="flex justify-between border-t border-stone-100 pt-2 font-semibold text-stone-800"><span>Total</span><span>CAD ${(order.pricing?.total ?? 0).toFixed(2)}</span></div>
            </div>
          </div>

          {/* Admin controls */}
          <div className="space-y-4 rounded-2xl border border-stone-200 bg-white px-5 py-4">
            <h2 className="font-medium text-stone-800">Update order</h2>
            <div>
              <label className="mb-1 block text-xs font-medium text-stone-500">Status</label>
              <select value={status} onChange={(e) => setStatus(e.target.value)}
                className="w-full rounded-xl border border-stone-200 px-3 py-2 text-sm text-stone-800 outline-none focus:border-stone-500 focus:ring-2 focus:ring-stone-100">
                {STATUS_OPTIONS.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
              </select>
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-stone-500">Tracking number</label>
              <input type="text" value={trackingNumber} onChange={(e) => setTracking(e.target.value)} placeholder="Canada Post or courier tracking #"
                className="w-full rounded-xl border border-stone-200 px-3 py-2 text-sm text-stone-800 outline-none focus:border-stone-500 focus:ring-2 focus:ring-stone-100" />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-stone-500">Notes</label>
              <textarea rows={3} value={notes} onChange={(e) => setNotes(e.target.value)} placeholder="Internal notes…"
                className="w-full resize-none rounded-xl border border-stone-200 px-3 py-2 text-sm text-stone-800 outline-none focus:border-stone-500 focus:ring-2 focus:ring-stone-100" />
            </div>
            <button type="button" onClick={() => patch({ status, trackingNumber, notes })} disabled={saving}
              className="w-full rounded-full bg-stone-800 py-2.5 text-sm font-medium text-white transition-colors hover:bg-stone-700 disabled:opacity-50">
              {saving ? "Saving…" : "Save changes"}
            </button>
            {saveMsg && !isPending && (
              <p className={`text-center text-sm ${saveMsg === "Saved." || saveMsg.includes("confirmed") || saveMsg.includes("rejected") ? "text-emerald-600" : "text-rose-600"}`}>{saveMsg}</p>
            )}
          </div>

          {/* Create shipment */}
          <div className="rounded-2xl border border-stone-200 bg-white px-5 py-4 space-y-3">
            <h2 className="font-medium text-stone-800">Shipment</h2>
            {order.shipping_provider_ref ? (
              <div className="space-y-1 text-sm text-stone-600">
                <p className="text-xs text-emerald-600 font-medium">✓ Label purchased</p>
                {order.tracking_number && <p>Tracking: <span className="font-mono">{order.tracking_number}</span></p>}
                {order.shipping_actual_cost != null && <p>Cost: CAD ${Number(order.shipping_actual_cost).toFixed(2)}</p>}
                {order.shipping_label_url && (
                  <a href={order.shipping_label_url} target="_blank" rel="noopener noreferrer"
                    className="inline-block mt-1 rounded-full bg-stone-800 px-4 py-1.5 text-xs font-medium text-white hover:bg-rose-500 transition-colors">
                    Download label
                  </a>
                )}
              </div>
            ) : (
              <>
                <p className="text-xs text-stone-500">
                  Purchases a shipping label and marks the order as shipped.
                  {order.shipping?.postage_type
                    ? " Uses the rate selected at checkout."
                    : " Will re-fetch the best available rate."}
                </p>
                <button
                  type="button"
                  onClick={createShipment}
                  disabled={creatingShipment || order.status === "cancelled"}
                  className="w-full rounded-full bg-emerald-600 py-2.5 text-sm font-medium text-white transition-colors hover:bg-emerald-700 disabled:opacity-50"
                >
                  {creatingShipment ? "Creating shipment…" : "Create shipment & buy label"}
                </button>
              </>
            )}
            {shipmentMsg && (
              <p className={`text-sm ${shipmentMsg.includes("failed") || shipmentMsg.includes("Failed") ? "text-rose-600" : "text-emerald-600"}`}>
                {shipmentMsg}
              </p>
            )}
          </div>

          {/* Date placed */}
          <div className="rounded-2xl border border-stone-100 bg-stone-50 px-5 py-4 text-sm text-stone-600">
            <p className="text-xs font-semibold uppercase tracking-widest text-stone-400">Placed on</p>
            <p className="mt-1 text-stone-800">{new Date(order.created_at).toLocaleString("en-CA", { year: "numeric", month: "long", day: "numeric", hour: "2-digit", minute: "2-digit" })}</p>
          </div>
        </div>
      </div>
    </div>
  );
}

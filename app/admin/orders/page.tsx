export const instant = false;

import { getAllOrders, type DbOrder } from "@/lib/db";
import Link from "next/link";

const STATUS_COLORS: Record<string, string> = {
  pending_payment:    "bg-amber-100 text-amber-700",
  payment_confirmed:  "bg-blue-100 text-blue-700",
  processing:         "bg-sky-100 text-sky-700",
  printing:           "bg-violet-100 text-violet-700",
  shipped:            "bg-emerald-100 text-emerald-700",
  delivered:          "bg-green-100 text-green-700",
  cancelled:          "bg-stone-100 text-stone-500",
};

function StatusBadge({ status }: { status: string }) {
  const cls = STATUS_COLORS[status] ?? "bg-stone-100 text-stone-500";
  return (
    <span className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium capitalize ${cls}`}>
      {status.replace(/_/g, " ")}
    </span>
  );
}

function customerName(o: DbOrder): string {
  return `${o.customer?.firstName ?? ""} ${o.customer?.lastName ?? ""}`.trim() || o.customer?.email || "—";
}

export default async function OrdersPage() {
  let orders: DbOrder[] = [];
  try {
    orders = await getAllOrders();
  } catch (err) {
    console.error("Failed to load orders:", err);
  }

  return (
    <div>
      <div className="mb-6 flex items-center justify-between">
        <div>
          <h1 className="font-serif text-2xl text-stone-800">Orders</h1>
          <p className="mt-1 text-sm text-stone-500">
            {orders.length === 0
              ? "No orders yet."
              : `${orders.length} order${orders.length !== 1 ? "s" : ""} total`}
          </p>
        </div>
        <span className="rounded-full bg-emerald-100 px-3 py-1 text-xs font-medium text-emerald-700">
          Neon DB
        </span>
      </div>

      <div className="overflow-hidden rounded-2xl border border-stone-200 bg-white">
        {orders.length === 0 ? (
          <div className="px-6 py-20 text-center">
            <p className="text-5xl">📋</p>
            <p className="mt-4 font-serif text-xl text-stone-600">No orders yet</p>
            <p className="mt-2 text-sm text-stone-400">Orders placed on the site will appear here.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-stone-100 bg-stone-50 text-left">
                  <th className="px-5 py-3 text-xs font-semibold uppercase tracking-widest text-stone-400">Order ID</th>
                  <th className="px-5 py-3 text-xs font-semibold uppercase tracking-widest text-stone-400">Customer</th>
                  <th className="px-5 py-3 text-xs font-semibold uppercase tracking-widest text-stone-400">Items</th>
                  <th className="px-5 py-3 text-xs font-semibold uppercase tracking-widest text-stone-400">Date</th>
                  <th className="px-5 py-3 text-xs font-semibold uppercase tracking-widest text-stone-400">Status</th>
                  <th className="px-5 py-3 text-right text-xs font-semibold uppercase tracking-widest text-stone-400">Total</th>
                  <th className="px-5 py-3"></th>
                </tr>
              </thead>
              <tbody className="divide-y divide-stone-50">
                {orders.map((order) => (
                  <tr key={order.id} className="transition-colors hover:bg-stone-50">
                    <td className="px-5 py-4 font-mono text-xs font-medium text-stone-700">{order.id}</td>
                    <td className="px-5 py-4">
                      <p className="font-medium text-stone-800">{customerName(order)}</p>
                      <p className="text-xs text-stone-400">{order.customer?.email ?? ""}</p>
                    </td>
                    <td className="px-5 py-4 text-stone-600">
                      {order.items?.length ?? 0} item{(order.items?.length ?? 0) !== 1 ? "s" : ""}
                    </td>
                    <td className="whitespace-nowrap px-5 py-4 text-stone-500">
                      {new Date(order.created_at).toLocaleDateString("en-CA", {
                        year: "numeric", month: "short", day: "numeric",
                      })}
                    </td>
                    <td className="px-5 py-4">
                      <StatusBadge status={order.status} />
                    </td>
                    <td className="px-5 py-4 text-right font-medium text-stone-800">
                      CAD ${(order.pricing?.total ?? 0).toFixed(2)}
                    </td>
                    <td className="px-5 py-4">
                      <Link href={`/admin/orders/${order.id}`} className="text-xs text-rose-500 hover:underline">
                        View →
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}

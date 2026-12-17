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

function StatCard({ label, value, sub }: { label: string; value: string; sub?: string }) {
  return (
    <div className="rounded-2xl border border-stone-200 bg-white px-6 py-5">
      <p className="text-xs font-semibold uppercase tracking-widest text-stone-400">{label}</p>
      <p className="mt-1 font-serif text-3xl text-stone-800">{value}</p>
      {sub && <p className="mt-1 text-xs text-stone-400">{sub}</p>}
    </div>
  );
}

function customerName(o: DbOrder): string {
  if (o.customer?.firstName || o.customer?.lastName) {
    return `${o.customer.firstName ?? ""} ${o.customer.lastName ?? ""}`.trim();
  }
  return o.customer?.email ?? "—";
}

export default async function AdminDashboard() {
  let orders: DbOrder[] = [];
  try {
    orders = await getAllOrders();
  } catch (err) {
    console.error("Failed to load orders:", err);
  }

  const totalRevenue = orders
    .filter((o) => o.status !== "cancelled" && o.status !== "pending_payment")
    .reduce((sum, o) => sum + (o.pricing?.total ?? 0), 0);

  const pendingCount = orders.filter(
    (o) => ["pending_payment", "payment_confirmed", "processing"].includes(o.status)
  ).length;

  const recentOrders = orders.slice(0, 10);

  return (
    <div>
      <div className="mb-6">
        <h1 className="font-serif text-2xl text-stone-800">Dashboard</h1>
        <p className="mt-1 text-sm text-stone-500">Welcome back. Here&apos;s what&apos;s happening.</p>
      </div>

      <div className="mb-8 grid gap-4 sm:grid-cols-3">
        <StatCard label="Total orders" value={String(orders.length)} />
        <StatCard label="Needs attention" value={String(pendingCount)} sub="pending or in progress" />
        <StatCard label="Revenue (confirmed)" value={`CAD $${totalRevenue.toFixed(2)}`} sub="excludes pending payments" />
      </div>

      <div className="rounded-2xl border border-stone-200 bg-white overflow-hidden">
        <div className="border-b border-stone-100 px-6 py-4 flex items-center justify-between">
          <h2 className="font-medium text-stone-800">Recent orders</h2>
          <span className="rounded-full bg-emerald-100 px-3 py-1 text-xs font-medium text-emerald-700">
            Neon DB
          </span>
        </div>

        {recentOrders.length === 0 ? (
          <div className="px-6 py-12 text-center">
            <p className="text-sm text-stone-400">No orders yet. Orders placed through the site will appear here.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-stone-100 text-left">
                  <th className="px-6 py-3 text-xs font-semibold uppercase tracking-widest text-stone-400">Order</th>
                  <th className="px-6 py-3 text-xs font-semibold uppercase tracking-widest text-stone-400">Customer</th>
                  <th className="px-6 py-3 text-xs font-semibold uppercase tracking-widest text-stone-400">Date</th>
                  <th className="px-6 py-3 text-xs font-semibold uppercase tracking-widest text-stone-400">Status</th>
                  <th className="px-6 py-3 text-xs font-semibold uppercase tracking-widest text-stone-400 text-right">Total</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-stone-50">
                {recentOrders.map((order) => (
                  <tr key={order.id} className="transition-colors hover:bg-stone-50">
                    <td className="px-6 py-4">
                      <Link
                        href={`/admin/orders/${order.id}`}
                        className="font-medium text-stone-800 transition-colors hover:text-rose-500"
                      >
                        {order.id}
                      </Link>
                    </td>
                    <td className="px-6 py-4 text-stone-600">{customerName(order)}</td>
                    <td className="px-6 py-4 text-stone-500">
                      {new Date(order.created_at).toLocaleDateString("en-CA", {
                        year: "numeric", month: "short", day: "numeric",
                      })}
                    </td>
                    <td className="px-6 py-4">
                      <StatusBadge status={order.status} />
                    </td>
                    <td className="px-6 py-4 text-right font-medium text-stone-800">
                      CAD ${(order.pricing?.total ?? 0).toFixed(2)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {orders.length > 10 && (
          <div className="border-t border-stone-100 px-6 py-3 text-center">
            <Link href="/admin/orders" className="text-sm text-rose-500 hover:underline">
              View all {orders.length} orders →
            </Link>
          </div>
        )}
      </div>
    </div>
  );
}

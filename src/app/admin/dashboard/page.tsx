import { prisma } from "@/lib/db/prisma";

export const instant = false;

export default async function AdminDashboardPage() {
  const [
    totalOrders,
    pendingOrders,
    completedOrders,
    totalProducts,
    publishedProducts,
    revenueAgg,
    recentOrders,
  ] = await Promise.all([
    prisma.order.count().catch(() => 0),
    prisma.order.count({ where: { orderStatus: "PENDING" } }).catch(() => 0),
    prisma.order.count({ where: { orderStatus: "DELIVERED" } }).catch(() => 0),
    prisma.product.count().catch(() => 0),
    prisma.product.count({ where: { status: "PUBLISHED" } }).catch(() => 0),
    prisma.order
      .aggregate({
        _sum: { total: true },
        where: { orderStatus: { not: "CANCELLED" } },
      })
      .catch(() => ({ _sum: { total: 0 } })),
    prisma.order
      .findMany({ orderBy: { createdAt: "desc" }, take: 5 })
      .catch(() => []),
  ]);

  const metrics = [
    { label: "Total Orders", value: totalOrders },
    { label: "Pending Orders", value: pendingOrders },
    { label: "Completed Orders", value: completedOrders },
    { label: "Total Products", value: totalProducts },
    { label: "Published Products", value: publishedProducts },
    {
      label: "Total Revenue",
      value: `PKR ${Number(revenueAgg._sum.total ?? 0).toLocaleString()}`,
    },
  ];

  return (
    <div>
      <h1 className="font-serif-display text-3xl font-semibold">
        Dashboard Overview
      </h1>
      <p className="mt-1 text-sm text-[var(--kp-text)]/70">
        Real-time store metrics from PostgreSQL.
      </p>

      <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {metrics.map((m) => (
          <div
            key={m.label}
            className="rounded-2xl border border-[var(--kp-soft-pink)] bg-white p-5"
          >
            <p className="text-xs font-semibold uppercase tracking-wider text-[var(--kp-accent)]">
              {m.label}
            </p>
            <p className="mt-2 font-serif-display text-2xl font-semibold">
              {m.value}
            </p>
          </div>
        ))}
      </div>

      <div className="mt-10 rounded-2xl border border-[var(--kp-soft-pink)] bg-white p-6">
        <h2 className="font-serif-display text-xl font-semibold">
          Recent Orders
        </h2>
        {recentOrders.length === 0 ? (
          <p className="mt-4 text-sm text-[var(--kp-text)]/60">No orders yet.</p>
        ) : (
          <div className="mt-4 overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-[var(--kp-soft-pink)] text-xs uppercase text-[var(--kp-text)]/60">
                  <th className="py-2">Order #</th>
                  <th className="py-2">Customer</th>
                  <th className="py-2">Status</th>
                  <th className="py-2">Total</th>
                </tr>
              </thead>
              <tbody>
                {recentOrders.map((o) => (
                  <tr key={o.id} className="border-b border-[var(--kp-soft-pink)]/40">
                    <td className="py-2.5 font-mono text-xs">{o.orderNumber}</td>
                    <td className="py-2.5">{o.customerName}</td>
                    <td className="py-2.5">{o.orderStatus}</td>
                    <td className="py-2.5">PKR {Number(o.total).toLocaleString()}</td>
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

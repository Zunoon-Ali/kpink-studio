import { prisma } from "@/lib/db/prisma";
import { ScrollReveal } from "@/components/ui/ScrollReveal";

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
    <div className="admin-page">
      <header className="admin-page-heading">
        <p className="admin-page-kicker">The studio desk</p>
        <h1>Good things, at a glance.</h1>
        <p>A calm overview of the orders and creations moving through your studio.</p>
      </header>

      <div className="admin-metric-grid" aria-label="Store summary">
        {metrics.map((metric, index) => (
          <ScrollReveal key={metric.label} delay={index * 55}>
            <article className="admin-metric-card">
              <p className="admin-metric-label">{metric.label}</p>
              <p className="admin-metric-value">{metric.value}</p>
            </article>
          </ScrollReveal>
        ))}
      </div>

      <ScrollReveal>
        <section className="admin-panel" aria-labelledby="recent-orders-title">
          <header className="admin-panel-heading">
            <div><p>From the shop</p><h2 id="recent-orders-title">Recent orders</h2></div>
            <span className="text-xs text-[var(--kp-text)]/55">Latest five</span>
          </header>
          {recentOrders.length === 0 ? (
            <p className="p-6 text-sm text-[var(--kp-muted)]">No orders yet. New orders will find their place here.</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="admin-table">
                <thead>
                  <tr><th>Order #</th><th>Customer</th><th>Status</th><th>Total</th></tr>
                </thead>
                <tbody>
                  {recentOrders.map((order) => (
                    <tr key={order.id}>
                      <td className="font-mono text-[11px]">{order.orderNumber}</td>
                      <td>{order.customerName}</td>
                      <td>{order.orderStatus}</td>
                      <td>PKR {Number(order.total).toLocaleString("en-PK")}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      </ScrollReveal>
    </div>
  );
}

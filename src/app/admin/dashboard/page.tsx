import Link from "next/link";
import { io } from "next/cache";
import { prisma } from "@/lib/db/prisma";
import {
  ShoppingBag,
  Clock,
  CheckCircle2,
  Package,
  Sparkles,
  Wallet,
} from "lucide-react";

export const instant = false;

export default async function AdminDashboardPage() {
  await io();

  const [
    totalOrders,
    pendingOrders,
    completedOrders,
    totalProducts,
    publishedProducts,
    revenueAgg,
    recentOrders,
    pendingReviews,
    activeWork,
    activeCollections,
    activeCategories,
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
    prisma.review.count({ where: { isApproved: false } }).catch(() => 0),
    prisma.order.count({ where: { orderStatus: { in: ["PROCESSING", "READY", "DISPATCHED"] } } }).catch(() => 0),
    prisma.collection.count({ where: { isActive: true } }).catch(() => 0),
    prisma.category.count({ where: { isActive: true } }).catch(() => 0),
  ]);

  const metrics = [
    { label: "Total Orders", value: totalOrders, icon: ShoppingBag },
    { label: "Pending Orders", value: pendingOrders, icon: Clock },
    { label: "Completed Orders", value: completedOrders, icon: CheckCircle2 },
    { label: "Total Products", value: totalProducts, icon: Package },
    { label: "Published Products", value: publishedProducts, icon: Sparkles },
    { label: "Active Collections", value: activeCollections, icon: Package },
    { label: "Active Categories", value: activeCategories, icon: Package },
    {
      label: "Total Revenue",
      value: `PKR ${Number(revenueAgg._sum.total ?? 0).toLocaleString()}`,
      icon: Wallet,
    },
  ];

  return (
    <div className="mx-auto max-w-6xl">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.22em] text-[var(--gold)]">
            The Studio Desk
          </p>
          <h1 className="mt-1 font-display text-3xl font-semibold text-[var(--maroon)]">
            Good things, at a glance.
          </h1>
        </div>
        <Link
          href="/admin/products"
          className="rounded-full bg-[var(--maroon)] px-5 py-2.5 text-xs font-semibold text-[var(--cream)] hover:bg-[var(--burgundy)]"
        >
          + Manage Products
        </Link>
      </div>

      <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {metrics.map((m) => {
          const Icon = m.icon;
          return (
            <div
              key={m.label}
              className="rounded-3xl border border-[var(--gold)]/30 bg-white/90 p-6 shadow-sm transition-transform hover:-translate-y-0.5"
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold uppercase tracking-wider text-[var(--maroon)]/70">
                  {m.label}
                </span>
                <span className="flex h-9 w-9 items-center justify-center rounded-full bg-[var(--blush-pink)]/50 text-[var(--maroon)]">
                  <Icon className="h-4 w-4" />
                </span>
              </div>
              <p className="mt-3 font-display text-3xl font-semibold text-[var(--maroon)]">
                {m.value}
              </p>
            </div>
          );
        })}
      </div>

      <section aria-label="Studio notifications" className="mt-7 grid gap-3 sm:grid-cols-3">
        <Link href="/admin/orders" className="rounded-2xl border border-[var(--gold)]/35 bg-white/90 p-4 text-sm hover:border-[var(--gold)]">
          <span className="block text-[10px] font-semibold uppercase tracking-wider text-[var(--maroon)]/60">New order queue</span>
          <strong className="mt-1 block text-lg text-[var(--maroon)]">{pendingOrders} need confirmation</strong>
        </Link>
        <Link href="/admin/reviews" className="rounded-2xl border border-[var(--gold)]/35 bg-white/90 p-4 text-sm hover:border-[var(--gold)]">
          <span className="block text-[10px] font-semibold uppercase tracking-wider text-[var(--maroon)]/60">Review approvals</span>
          <strong className="mt-1 block text-lg text-[var(--maroon)]">{pendingReviews} waiting</strong>
        </Link>
        <Link href="/admin/orders" className="rounded-2xl border border-[var(--gold)]/35 bg-white/90 p-4 text-sm hover:border-[var(--gold)]">
          <span className="block text-[10px] font-semibold uppercase tracking-wider text-[var(--maroon)]/60">Making & dispatch</span>
          <strong className="mt-1 block text-lg text-[var(--maroon)]">{activeWork} active orders</strong>
        </Link>
      </section>

      <section className="mt-8 rounded-3xl border border-[var(--gold)]/30 bg-white/90 p-5 sm:p-6" aria-labelledby="catalog-admin-heading">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div><p className="text-[10px] font-semibold uppercase tracking-[.2em] text-[var(--gold)]">Catalog controls</p><h2 id="catalog-admin-heading" className="mt-1 font-display text-xl font-semibold text-[var(--maroon)]">Know where to manage each part</h2></div>
          <div className="flex flex-wrap gap-3 text-xs font-semibold"><Link href="/admin/branding" className="text-[var(--maroon)] underline">Chatbot settings →</Link><Link href="/admin/content" className="text-[var(--maroon)] underline">Homepage content →</Link></div>
        </div>
        <div className="mt-4 grid gap-3 sm:grid-cols-3">
          <Link href="/admin/products" className="rounded-2xl border border-[var(--gold)]/25 bg-[var(--cream)]/70 p-4 hover:border-[var(--gold)]"><strong className="text-sm text-[var(--maroon)]">Products</strong><span className="mt-1 block text-xs text-[var(--dark-brown)]/65">{totalProducts} total · {publishedProducts} published</span><span className="mt-2 block text-xs font-semibold text-[var(--maroon)]">Edit names, details and media →</span></Link>
          <Link href="/admin/categories" className="rounded-2xl border border-[var(--gold)]/25 bg-[var(--cream)]/70 p-4 hover:border-[var(--gold)]"><strong className="text-sm text-[var(--maroon)]">Categories</strong><span className="mt-1 block text-xs text-[var(--dark-brown)]/65">{activeCategories} active</span><span className="mt-2 block text-xs font-semibold text-[var(--maroon)]">Group products by type →</span></Link>
          <Link href="/admin/collections" className="rounded-2xl border border-[var(--gold)]/25 bg-[var(--cream)]/70 p-4 hover:border-[var(--gold)]"><strong className="text-sm text-[var(--maroon)]">Collections</strong><span className="mt-1 block text-xs text-[var(--dark-brown)]/65">{activeCollections} active</span><span className="mt-2 block text-xs font-semibold text-[var(--maroon)]">Curate collection pages →</span></Link>
        </div>
        <p className="mt-4 rounded-xl bg-[var(--blush-pink)]/25 p-3 text-xs leading-5 text-[var(--dark-brown)]/75">Order timing note: gajra is ready within 2 working days. Confirm other making and delivery estimates on WhatsApp; urgent requests may have extra charges.</p>
      </section>

      <div className="mt-10 rounded-3xl border border-[var(--gold)]/30 bg-white/90 p-6 shadow-sm">
        <div className="flex items-center justify-between">
          <h2 className="font-display text-xl font-semibold text-[var(--maroon)]">
            Recent Orders
          </h2>
          <Link
            href="/admin/orders"
            className="text-xs font-medium text-[var(--maroon)] underline"
          >
            View all →
          </Link>
        </div>

        {recentOrders.length === 0 ? (
          <p className="mt-4 text-sm text-[var(--dark-brown)]/65">
            No orders yet. New orders will appear here.
          </p>
        ) : (
          <div className="mt-4 overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-[var(--gold)]/25 text-xs uppercase text-[var(--maroon)]/60">
                  <th className="py-2.5">Order #</th>
                  <th className="py-2.5">Customer</th>
                  <th className="py-2.5">Status</th>
                  <th className="py-2.5">Total</th>
                </tr>
              </thead>
              <tbody>
                {recentOrders.map((o) => (
                  <tr key={o.id} className="border-b border-[var(--gold)]/15">
                    <td className="py-3 font-mono text-xs font-semibold text-[var(--maroon)]">
                      {o.orderNumber}
                    </td>
                    <td className="py-3">{o.customerName}</td>
                    <td className="py-3">
                      <span className="rounded-full bg-[var(--blush-pink)]/60 px-2.5 py-0.5 text-[11px] font-medium text-[var(--maroon)]">
                        {o.orderStatus}
                      </span>
                    </td>
                    <td className="py-3 font-medium">
                      PKR {Number(o.total).toLocaleString()}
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

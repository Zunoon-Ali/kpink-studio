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

  const now = new Date();
  const todayPKT = new Date(now.getTime() + 5 * 60 * 60 * 1000);
  const todayKey = todayPKT.toISOString().slice(0, 10);
  const todayUtc = new Date(Date.UTC(todayPKT.getUTCFullYear(), todayPKT.getUTCMonth(), todayPKT.getUTCDate()));
  const weekStart = new Date(todayUtc.getTime() - 6 * 24 * 60 * 60 * 1000);
  const weekStartKey = weekStart.toISOString().slice(0, 10);
  await prisma.visitorEvent.deleteMany({ where: { createdAt: { lt: new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000) } } }).catch(() => undefined);
  const [visitorSummary, visitorDaily, popularPages, recentVisits] = await Promise.all([
    prisma.$queryRaw<Array<{ visitors: number; pageviews: number }>>`
      SELECT COUNT(DISTINCT "visitorHash")::int AS visitors, COUNT(*)::int AS pageviews
      FROM "public"."VisitorEvent" WHERE "visitDay" = ${todayKey}
    `.catch(() => []),
    prisma.$queryRaw<Array<{ day: Date; visitors: number; pageviews: number }>>`
      SELECT "visitDay"::date AS day,
             COUNT(DISTINCT "visitorHash")::int AS visitors,
             COUNT(*)::int AS pageviews
      FROM "public"."VisitorEvent" WHERE "visitDay" >= ${weekStartKey}
      GROUP BY "visitDay" ORDER BY "visitDay"
    `.catch(() => []),
    prisma.$queryRaw<Array<{ path: string; visitors: number; pageviews: number }>>`
      SELECT "path", COUNT(DISTINCT "visitorHash")::int AS visitors, COUNT(*)::int AS pageviews
      FROM "public"."VisitorEvent" WHERE "visitDay" >= ${weekStartKey}
      GROUP BY "path" ORDER BY visitors DESC, pageviews DESC LIMIT 6
    `.catch(() => []),
    prisma.$queryRaw<Array<{ path: string; createdAt: Date }>>`
      SELECT "path", "createdAt" FROM "public"."VisitorEvent"
      ORDER BY "createdAt" DESC LIMIT 8
    `.catch(() => []),
  ]);
  const anonymousVisitors = await prisma.$queryRaw<Array<{ visitor: string; pages: number; lastPage: string; lastSeen: Date }>>`
    SELECT LEFT("visitorHash", 10) AS visitor,
           COUNT(*)::int AS pages,
           (ARRAY_AGG("path" ORDER BY "createdAt" DESC))[1] AS "lastPage",
           MAX("createdAt") AS "lastSeen"
    FROM "public"."VisitorEvent"
    WHERE "createdAt" >= ${new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000)}
    GROUP BY "visitorHash"
    ORDER BY "lastSeen" DESC
    LIMIT 8
  `.catch(() => []);
  const todayVisitors = visitorSummary[0]?.visitors ?? 0;
  const todayPageviews = visitorSummary[0]?.pageviews ?? 0;
  const dailyByDate = new Map(visitorDaily.map((row) => [new Date(row.day).toISOString().slice(0, 10), row]));
  const visitorDays = Array.from({ length: 7 }, (_, index) => {
    const date = new Date(weekStart.getTime() + index * 24 * 60 * 60 * 1000);
    const key = date.toISOString().slice(0, 10);
    return { key, label: date.toLocaleDateString("en-PK", { weekday: "short", day: "numeric", timeZone: "UTC" }), ...(dailyByDate.get(key) ?? { visitors: 0, pageviews: 0 }) };
  });
  const maxDailyVisitors = Math.max(1, ...visitorDays.map((day) => day.visitors));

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

      <section className="mt-8 rounded-3xl border border-[var(--gold)]/30 bg-white/90 p-5 shadow-sm sm:p-6" aria-labelledby="visitor-analytics-heading">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <p className="text-[10px] font-semibold uppercase tracking-[.2em] text-[var(--gold)]">Store traffic · past 7 days</p>
            <h2 id="visitor-analytics-heading" className="mt-1 font-display text-xl font-semibold text-[var(--maroon)]">Visitors &amp; page views</h2>
          </div>
          <Link href="/admin/orders" className="text-xs font-semibold text-[var(--maroon)] underline">Customer contacts from orders →</Link>
        </div>
        <div className="mt-4 grid gap-3 sm:grid-cols-2">
          <div className="rounded-2xl bg-[var(--cream)]/75 p-4"><span className="text-[10px] font-semibold uppercase tracking-wider text-[var(--dark-brown)]/65">Approx. unique visitors today</span><p className="mt-1 font-display text-3xl font-semibold text-[var(--maroon)]">{todayVisitors}</p></div>
          <div className="rounded-2xl bg-[var(--cream)]/75 p-4"><span className="text-[10px] font-semibold uppercase tracking-wider text-[var(--dark-brown)]/65">Unique page visits today</span><p className="mt-1 font-display text-3xl font-semibold text-[var(--maroon)]">{todayPageviews}</p></div>
        </div>
        <div className="mt-5 grid gap-6 lg:grid-cols-2">
          <div>
            <h3 className="text-xs font-semibold text-[var(--dark-brown)]">Daily visitors</h3>
            <div className="mt-3 grid grid-cols-7 items-end gap-2" aria-label="Visitors per day over the last seven days">
              {visitorDays.map((day) => <div key={day.key} className="flex min-w-0 flex-col items-center gap-1.5"><span className="text-[10px] font-semibold text-[var(--dark-brown)]">{day.visitors}</span><div className="flex h-20 w-full items-end rounded-md bg-[var(--cream)]"><div className="w-full rounded-md bg-[var(--kp-accent)]" style={{ height: `${Math.max(day.visitors ? 12 : 0, (day.visitors / maxDailyVisitors) * 100)}%` }} /></div><span className="text-[9px] text-[var(--dark-brown)]/65">{day.label}</span></div>)}
            </div>
          </div>
          <div>
            <h3 className="text-xs font-semibold text-[var(--dark-brown)]">Most visited pages</h3>
            {popularPages.length ? <ul className="mt-2 divide-y divide-[var(--gold)]/15">{popularPages.map((page) => <li key={page.path} className="flex items-center justify-between gap-3 py-2 text-xs"><span className="min-w-0 truncate font-mono text-[var(--dark-brown)]">{page.path}</span><span className="shrink-0 text-[var(--dark-brown)]/70">{page.visitors} visitors · {page.pageviews} views</span></li>)}</ul> : <p className="mt-2 text-xs text-[var(--dark-brown)]/65">No visits recorded yet.</p>}
          </div>
        </div>
        <div className="mt-5 border-t border-[var(--gold)]/20 pt-4">
          <h3 className="text-xs font-semibold text-[var(--dark-brown)]">Recent anonymous visitors</h3>
          {anonymousVisitors.length ? <ul className="mt-2 grid gap-2 sm:grid-cols-2">{anonymousVisitors.map((visitor) => <li key={visitor.visitor} className="flex min-w-0 items-center justify-between gap-2 rounded-lg bg-[var(--cream)]/65 px-3 py-2 text-[11px]"><span className="min-w-0"><strong className="font-mono text-[var(--maroon)]">Visitor {visitor.visitor}</strong><span className="ml-2 text-[var(--dark-brown)]/65">{visitor.pages} page visits · last: <span className="font-mono">{visitor.lastPage}</span></span></span><time className="shrink-0 text-[var(--dark-brown)]/60">{visitor.lastSeen.toLocaleString("en-PK", { timeZone: "Asia/Karachi", dateStyle: "short", timeStyle: "short" })}</time></li>)}</ul> : <p className="mt-2 text-xs text-[var(--dark-brown)]/65">Anonymous visitor IDs will appear here.</p>}
        </div>
        <div className="mt-5 border-t border-[var(--gold)]/20 pt-4">
          <h3 className="text-xs font-semibold text-[var(--dark-brown)]">Recent page visits</h3>
          {recentVisits.length ? <ul className="mt-2 grid gap-2 sm:grid-cols-2">{recentVisits.map((visit, index) => <li key={`${visit.path}-${visit.createdAt.toISOString()}-${index}`} className="flex min-w-0 items-center justify-between gap-2 rounded-lg bg-[var(--cream)]/65 px-3 py-2 text-[11px]"><span className="truncate font-mono text-[var(--dark-brown)]">{visit.path}</span><time className="shrink-0 text-[var(--dark-brown)]/60">{visit.createdAt.toLocaleString("en-PK", { timeZone: "Asia/Karachi", dateStyle: "short", timeStyle: "short" })}</time></li>)}</ul> : <p className="mt-2 text-xs text-[var(--dark-brown)]/65">Your storefront visits will appear here.</p>}
        </div>
        <p className="mt-4 rounded-xl border border-[var(--gold)]/20 bg-[var(--cream)]/50 p-3 text-[10px] leading-5 text-[var(--dark-brown)]/70">Visitor counts are approximate: people sharing the same network and browser may count as one. A page is counted once per visitor per day. Raw IPs and page query strings are not saved; records older than 30 days are removed. Email and phone appear only when customers provide them with an order or contact request.</p>
      </section>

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

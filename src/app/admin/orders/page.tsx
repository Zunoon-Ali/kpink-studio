import { Suspense } from "react";
import { io } from "next/cache";
import { prisma } from "@/lib/db/prisma";
import { RouteFallback } from "@/components/RouteFallback";

export const instant = false;

export default function AdminOrdersPage() {
  return <Suspense fallback={<RouteFallback />}><OrdersContent /></Suspense>;
}

async function OrdersContent() {
  await io();
  const orders = await prisma.order
    .findMany({ include: { items: true }, orderBy: { createdAt: "desc" } });

  return (
    <div className="admin-page">
      <header className="admin-page-heading"><p className="admin-page-kicker">The shop floor</p><h1>Orders</h1><p>Every thoughtful gift currently on its way.</p></header>
      <div className="admin-panel overflow-hidden">
        {orders.length === 0 ? (
          <p className="text-sm text-[var(--kp-text)]/60">No orders found.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="admin-table">
              <thead>
                <tr className="border-b border-[var(--kp-soft-pink)] text-xs uppercase text-[var(--kp-text)]/60">
                  <th className="py-2">Order #</th>
                  <th className="py-2">Customer</th>
                  <th className="py-2">City</th>
                  <th className="py-2">Total</th>
                  <th className="py-2">Status</th>
                </tr>
              </thead>
              <tbody>
                {orders.map((o) => (
                  <tr key={o.id} className="border-b border-[var(--kp-soft-pink)]/40">
                    <td className="py-2.5 font-mono text-xs">{o.orderNumber}</td>
                    <td className="py-2.5">{o.customerName}</td>
                    <td className="py-2.5">{o.city}</td>
                    <td className="py-2.5">PKR {Number(o.total).toLocaleString()}</td>
                    <td className="py-2.5">{o.orderStatus}</td>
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

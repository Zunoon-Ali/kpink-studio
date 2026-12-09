import { prisma } from "@/lib/db/prisma";

export const instant = false;

export default async function AdminOrdersPage() {
  const orders = await prisma.order
    .findMany({ include: { items: true }, orderBy: { createdAt: "desc" } })
    .catch(() => []);

  return (
    <div className="mx-auto max-w-6xl">
      <div>
        <p className="text-xs font-semibold uppercase tracking-[0.22em] text-[var(--gold)]">
          The Shop Floor
        </p>
        <h1 className="mt-1 font-display text-3xl font-semibold text-[var(--maroon)]">
          Orders
        </h1>
        <p className="mt-1 text-sm text-[var(--dark-brown)]/70">
          Every thoughtful gift currently on its way.
        </p>
      </div>

      <div className="mt-8 rounded-3xl border border-[var(--gold)]/30 bg-white/90 p-6 shadow-sm">
        {orders.length === 0 ? (
          <p className="py-10 text-center text-sm text-[var(--dark-brown)]/65">
            No orders found yet.
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-[var(--gold)]/25 text-xs uppercase text-[var(--maroon)]/60">
                  <th className="py-2.5">Order #</th>
                  <th className="py-2.5">Customer</th>
                  <th className="py-2.5">City</th>
                  <th className="py-2.5">Total</th>
                  <th className="py-2.5">Status</th>
                </tr>
              </thead>
              <tbody>
                {orders.map((o) => (
                  <tr key={o.id} className="border-b border-[var(--gold)]/15">
                    <td className="py-3 font-mono text-xs font-semibold text-[var(--maroon)]">
                      {o.orderNumber}
                    </td>
                    <td className="py-3">{o.customerName}</td>
                    <td className="py-3">{o.city}</td>
                    <td className="py-3 font-medium">
                      PKR {Number(o.total).toLocaleString()}
                    </td>
                    <td className="py-3">
                      <span className="rounded-full bg-[var(--blush-pink)]/60 px-2.5 py-0.5 text-[11px] font-medium text-[var(--maroon)]">
                        {o.orderStatus}
                      </span>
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

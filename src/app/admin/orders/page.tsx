"use client";

import { Fragment, useCallback, useEffect, useState } from "react";
import { ChevronDown, ChevronUp, LoaderCircle } from "lucide-react";
import { AdminPageHeader, Badge, EmptyState, ErrorState, Panel, TableSkeleton, SearchInput } from "@/components/admin/ui";

interface OrderItem { id: string; productTitle: string; sku: string; variantName?: string | null; quantity: number; unitPrice: number | string; lineTotal: number | string }
interface Order {
  id: string; orderNumber: string; customerName: string; customerEmail: string; customerPhone: string;
  shippingAddress: string; city: string; notes?: string | null; subtotal: number | string;
  discountAmount: number | string; deliveryFee: number | string; total: number | string;
  paymentMethod: string; paymentStatus: string; orderStatus: string; createdAt: string; items: OrderItem[];
}

const STATUSES = ["PENDING", "CONFIRMED", "PROCESSING", "READY", "DISPATCHED", "DELIVERED", "CANCELLED", "RETURNED"];
const statusTone = (s: string) => s === "DELIVERED" ? "green" : s === "CANCELLED" || s === "RETURNED" ? "red" : s === "PENDING" ? "amber" : "pink";

export default function AdminOrdersPage() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [query, setQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [expanded, setExpanded] = useState<string | null>(null);
  const [updating, setUpdating] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true); setError("");
    try {
      const res = await fetch("/api/admin/orders");
      const d = await res.json();
      if (!res.ok) throw new Error(d.error || "Could not load orders.");
      setOrders(Array.isArray(d) ? d : []);
    } catch (e) { setError(e instanceof Error ? e.message : "Could not load orders."); }
    finally { setLoading(false); }
  }, []);

  useEffect(() => {
    const timer = window.setTimeout(() => { void load(); }, 0);
    return () => window.clearTimeout(timer);
  }, [load]);

  async function updateStatus(orderId: string, status: string) {
    const suggested = status === "PROCESSING" ? "We have started making your order with care." : status === "DISPATCHED" ? "Your order has been handed to the courier. We will share delivery updates as available." : status === "READY" ? "Your handmade order is ready for dispatch." : `Your order status has been updated to ${status.toLowerCase()}.`;
    const message = window.prompt("Message to include in the customer email (leave blank to update status only):", suggested);
    if (message === null) return;
    setUpdating(orderId);
    try {
      const res = await fetch("/api/admin/orders", {
        method: "PATCH", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ orderId, status, message: message.trim() || undefined }),
      });
      if (!res.ok) { const d = await res.json(); throw new Error(d.error || "Update failed"); }
      await load();
    } catch (e) { setError(e instanceof Error ? e.message : "Update failed"); }
    finally { setUpdating(null); }
  }

  const filtered = orders.filter((o) => {
    const q = query.trim().toLowerCase();
    const matchQ = !q || o.orderNumber.toLowerCase().includes(q) || o.customerName.toLowerCase().includes(q) || o.customerEmail.toLowerCase().includes(q);
    const matchS = !statusFilter || o.orderStatus === statusFilter;
    return matchQ && matchS;
  });

  return (
    <div className="mx-auto max-w-6xl pb-10">
      <AdminPageHeader eyebrow="The Shop Floor" title="Orders" description="Every thoughtful gift currently on its way." />
      <div className="mb-4 flex flex-wrap items-center gap-3">
        <SearchInput value={query} onChange={setQuery} placeholder="Search order #, name or email…" />
        <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} className="h-10 rounded-xl border border-[var(--kp-soft-pink)] bg-white px-3 text-sm">
          <option value="">All statuses</option>
          {STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
        </select>
        <span className="text-xs text-[var(--kp-text)]/60">{filtered.length} orders</span>
      </div>

      <Panel className="overflow-hidden">
        {loading ? <TableSkeleton /> : error && orders.length === 0 ? <ErrorState message={error} onRetry={load} /> : filtered.length === 0 ? <EmptyState title="No orders found" hint="Orders placed on the storefront will appear here." /> : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[760px] text-left text-sm">
              <thead>
                <tr className="border-b border-[var(--kp-soft-pink)] text-[11px] uppercase tracking-wider text-[var(--kp-text)]/55">
                  <th className="px-5 py-3">Order</th><th className="px-5 py-3">Customer</th><th className="px-5 py-3">Items</th>
                  <th className="px-5 py-3">Total</th><th className="px-5 py-3">Status</th><th className="px-5 py-3">Update</th><th className="px-5 py-3" />
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--kp-soft-pink)]/70">
                {filtered.map((o) => (
                  <Fragment key={o.id}>
                    <tr className="hover:bg-[var(--kp-cream)]/50">
                      <td className="px-5 py-3.5">
                        <p className="font-mono text-xs font-semibold text-[var(--kp-accent)]">{o.orderNumber}</p>
                        <p className="text-[10px] text-[var(--kp-text)]/50">{new Date(o.createdAt).toLocaleDateString("en-PK")}</p>
                      </td>
                      <td className="px-5 py-3.5"><p className="font-medium">{o.customerName}</p><p className="text-[11px] text-[var(--kp-text)]/55">{o.city}</p></td>
                      <td className="px-5 py-3.5 text-xs">{o.items.reduce((s, i) => s + i.quantity, 0)} item(s)</td>
                      <td className="px-5 py-3.5 font-medium">PKR {Number(o.total).toLocaleString()}</td>
                      <td className="px-5 py-3.5"><Badge tone={statusTone(o.orderStatus)}>{o.orderStatus}</Badge></td>
                      <td className="px-5 py-3.5">
                        <select
                          value={o.orderStatus}
                          disabled={updating === o.id}
                          onChange={(e) => updateStatus(o.id, e.target.value)}
                          className="rounded-lg border border-[var(--kp-soft-pink)] bg-white px-2 py-1.5 text-[11px]"
                        >
                          {STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
                        </select>
                        {updating === o.id && <LoaderCircle size={12} className="ml-2 inline animate-spin" />}
                      </td>
                      <td className="px-5 py-3.5">
                        <button type="button" onClick={() => setExpanded(expanded === o.id ? null : o.id)} className="rounded-full p-1.5 hover:bg-[var(--kp-soft-pink)]/60" aria-label="Toggle details">
                          {expanded === o.id ? <ChevronUp size={15} /> : <ChevronDown size={15} />}
                        </button>
                      </td>
                    </tr>
                    {expanded === o.id && (
                      <tr className="bg-[var(--kp-cream)]/40">
                        <td colSpan={7} className="px-5 py-4">
                          <div className="grid gap-4 text-xs sm:grid-cols-2 lg:grid-cols-3">
                            <div><p className="font-semibold text-[var(--kp-text)]/70">Customer</p><p>{o.customerName} · {o.customerPhone}</p><p className="text-[var(--kp-text)]/60">{o.customerEmail}</p></div>
                            <div><p className="font-semibold text-[var(--kp-text)]/70">Shipping</p><p className="text-[var(--kp-text)]/80">{o.shippingAddress}, {o.city}</p>{o.notes && <p className="mt-1 italic text-[var(--kp-text)]/60">“{o.notes}”</p>}</div>
                            <div><p className="font-semibold text-[var(--kp-text)]/70">Payment</p><p>{o.paymentMethod} · {o.paymentStatus}</p><p className="mt-1">Subtotal PKR {Number(o.subtotal).toLocaleString()} · Discount PKR {Number(o.discountAmount).toLocaleString()} · Delivery PKR {Number(o.deliveryFee).toLocaleString()}</p></div>
                          </div>
                          <table className="mt-3 w-full text-left text-xs">
                            <thead><tr className="text-[var(--kp-text)]/55"><th className="py-1">Item</th><th className="py-1">SKU</th><th className="py-1">Qty</th><th className="py-1 text-right">Total</th></tr></thead>
                            <tbody>{o.items.map((i) => <tr key={i.id} className="border-t border-[var(--kp-soft-pink)]/60"><td className="py-1.5">{i.productTitle}{i.variantName ? ` (${i.variantName})` : ""}</td><td className="py-1.5 font-mono">{i.sku}</td><td className="py-1.5">{i.quantity}</td><td className="py-1.5 text-right">PKR {Number(i.lineTotal).toLocaleString()}</td></tr>)}</tbody>
                          </table>
                        </td>
                      </tr>
                    )}
                  </Fragment>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Panel>
    </div>
  );
}

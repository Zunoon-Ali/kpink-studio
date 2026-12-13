"use client";

import { useCallback, useEffect, useState } from "react";
import { LoaderCircle, Package, Pencil, Plus, Trash2, X } from "lucide-react";
import { AdminPageHeader, Badge, EmptyState, ErrorState, inputClass, labelClass, Panel, TableSkeleton, ConfirmDialog } from "@/components/admin/ui";

interface BundleItem { productId: string; quantity: number }
interface Bundle {
  id: string; title: string; slug: string; description: string; imageUrl: string | null;
  bundlePrice: number | string; isActive: boolean;
  items: Array<{ productId: string; quantity: number; product?: { title: string } }>;
}
interface ProductOption { id: string; title: string; basePrice: number | string | null; salePrice: number | string | null }

const productPrice = (p: ProductOption | undefined) => {
  const price = p ? (p.salePrice ?? p.basePrice) : null;
  return price == null ? "price on request" : `PKR ${Number(price).toLocaleString()}`;
};

const blank = { title: "", slug: "", description: "", imageUrl: "", bundlePrice: "", isActive: true, items: [] as BundleItem[] };

export default function AdminBundlesPage() {
  const [bundles, setBundles] = useState<Bundle[]>([]);
  const [products, setProducts] = useState<ProductOption[]>([]);
  const [form, setForm] = useState<typeof blank>(blank);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editing, setEditing] = useState(false);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [confirmDelete, setConfirmDelete] = useState<Bundle | null>(null);
  const [pickProduct, setPickProduct] = useState("");
  const [pickQty, setPickQty] = useState("1");

  const load = useCallback(async () => {
    setLoading(true); setError("");
    try {
      const [b, p] = await Promise.all([
        fetch("/api/admin/bundles").then((r) => r.json()),
        fetch("/api/admin/products?all=1&pageSize=200").then((r) => r.json()),
      ]);
      if (b.error) throw new Error(b.error);
      setBundles(b.items ?? []);
      setProducts((p.items ?? p.products ?? []).map((x: Record<string, unknown>) => ({
        id: String(x.id), title: String(x.title),
        basePrice: x.basePrice == null ? null : Number(x.basePrice), salePrice: x.salePrice == null ? null : Number(x.salePrice),
      })));
    } catch (e) { setError(e instanceof Error ? e.message : "Load failed"); }
    finally { setLoading(false); }
  }, []);

  useEffect(() => {
    const timer = window.setTimeout(() => { void load(); }, 0);
    return () => window.clearTimeout(timer);
  }, [load]);

  function slugify(t: string) { return t.toLowerCase().trim().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, ""); }

  function startEdit(b: Bundle) {
    setForm({
      title: b.title, slug: b.slug, description: b.description,
      imageUrl: b.imageUrl ?? "", bundlePrice: String(b.bundlePrice), isActive: b.isActive,
      items: b.items.map((i) => ({ productId: i.productId, quantity: i.quantity })),
    });
    setEditingId(b.id); setEditing(true); setNotice("");
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function addItem() {
    if (!pickProduct) return;
    if (form.items.some((i) => i.productId === pickProduct)) return;
    setForm((v) => ({ ...v, items: [...v.items, { productId: pickProduct, quantity: Math.max(1, Number(pickQty) || 1) }] }));
    setPickProduct(""); setPickQty("1");
  }

  const itemsTotal = form.items.reduce((sum, i) => {
    const p = products.find((x) => x.id === i.productId);
    return sum + (p ? Number(p.salePrice ?? p.basePrice ?? 0) : 0) * i.quantity;
  }, 0);

  async function save(e: React.FormEvent) {
    e.preventDefault(); setSaving(true); setError(""); setNotice("");
    try {
      const res = await fetch("/api/admin/bundles", {
        method: editingId ? "PATCH" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...form, id: editingId ?? undefined, bundlePrice: Number(form.bundlePrice) || 0 }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Save failed");
      setEditing(false); setForm(blank); setEditingId(null);
      setNotice(editingId ? "Bundle updated." : "Bundle created.");
      await load();
    } catch (err) { setError(err instanceof Error ? err.message : "Save failed"); }
    finally { setSaving(false); }
  }

  async function remove() {
    if (!confirmDelete) return;
    const res = await fetch(`/api/admin/bundles?id=${confirmDelete.id}`, { method: "DELETE" });
    if (res.ok) { setNotice("Bundle deleted."); setConfirmDelete(null); await load(); }
    else { const d = await res.json(); setError(d.error || "Delete failed"); }
  }

  return (
    <div className="mx-auto max-w-6xl pb-10">
      <AdminPageHeader eyebrow="Promotions" title="Bundles" description="Grouped products sold together at a combined price."
        actions={<button type="button" onClick={() => { setForm(blank); setEditingId(null); setEditing(true); setNotice(""); }} className="inline-flex items-center gap-2 rounded-full bg-[var(--kp-accent)] px-5 py-3 text-xs font-semibold text-white"><Plus size={16} />New bundle</button>} />

      {editing && (
        <form onSubmit={save} className="admin-panel mb-8 space-y-5 p-5 sm:p-7">
          <div className="flex items-start justify-between"><div><p className="text-[10px] font-semibold uppercase tracking-[.18em] text-[var(--kp-accent)]">{editingId ? "Edit bundle" : "New bundle"}</p><h2 className="mt-1 font-serif-display text-2xl font-semibold">{form.title || "Untitled bundle"}</h2></div><button type="button" onClick={() => setEditing(false)} className="rounded-full p-2 hover:bg-[var(--kp-soft-pink)]"><X size={18} /></button></div>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            <label className={labelClass}>Bundle name<input className={inputClass} required value={form.title} onChange={(e) => setForm((v) => ({ ...v, title: e.target.value, slug: editingId ? v.slug : slugify(e.target.value) }))} /></label>
            <label className={labelClass}>Slug<input className={inputClass} required pattern="[a-z0-9-]+" value={form.slug} onChange={(e) => setForm((v) => ({ ...v, slug: e.target.value }))} /></label>
            <label className={labelClass}>Bundle price (PKR)<input className={inputClass} type="number" min="0" step="1" required value={form.bundlePrice} onChange={(e) => setForm((v) => ({ ...v, bundlePrice: e.target.value }))} /></label>
            <label className={`${labelClass} sm:col-span-2 lg:col-span-3`}>Description<textarea className={inputClass} rows={3} required value={form.description} onChange={(e) => setForm((v) => ({ ...v, description: e.target.value }))} /></label>
            <label className={`${labelClass} sm:col-span-2`}>Image URL<input className={inputClass} value={form.imageUrl} onChange={(e) => setForm((v) => ({ ...v, imageUrl: e.target.value }))} placeholder="/uploads/… or https://…" /></label>
            <label className="flex items-center gap-2 self-end pb-2 text-xs font-medium"><input type="checkbox" checked={form.isActive} onChange={(e) => setForm((v) => ({ ...v, isActive: e.target.checked }))} className="h-4 w-4 accent-[var(--kp-accent)]" />Active on storefront</label>
          </div>

          <div className="rounded-xl border border-[var(--kp-soft-pink)] p-4">
            <p className="text-xs font-semibold uppercase tracking-wider text-[var(--kp-text)]/60">Products in this bundle</p>
            <div className="mt-3 flex flex-wrap items-end gap-3">
              <label className={`${labelClass} min-w-56 flex-1`}><span className="sr-only">Product</span>
                <select className={inputClass} value={pickProduct} onChange={(e) => setPickProduct(e.target.value)}>
                  <option value="">Choose a product…</option>
                  {products.filter((p) => !form.items.some((i) => i.productId === p.id)).map((p) => <option key={p.id} value={p.id}>{p.title} — {productPrice(p)}</option>)}
                </select>
              </label>
              <label className={labelClass}>Qty<input className={`${inputClass} w-24`} type="number" min="1" value={pickQty} onChange={(e) => setPickQty(e.target.value)} /></label>
              <button type="button" onClick={addItem} disabled={!pickProduct} className="inline-flex h-10 items-center gap-1.5 rounded-xl bg-[var(--kp-accent)] px-4 text-xs font-semibold text-white disabled:opacity-50"><Plus size={14} />Add</button>
            </div>
            {form.items.length > 0 && (
              <ul className="mt-3 space-y-2">
                {form.items.map((i) => {
                  const p = products.find((x) => x.id === i.productId);
                  return (
                    <li key={i.productId} className="flex items-center justify-between rounded-lg bg-[var(--kp-cream)]/60 px-3 py-2 text-sm">
                      <span>{p?.title ?? i.productId} × {i.quantity}</span>
                      <span className="flex items-center gap-3">
                        <span className="text-xs text-[var(--kp-text)]/60">{productPrice(p)}{p ? ` × ${i.quantity}` : ""}</span>
                        <button type="button" onClick={() => setForm((v) => ({ ...v, items: v.items.filter((x) => x.productId !== i.productId) }))} className="text-red-600"><Trash2 size={14} /></button>
                      </span>
                    </li>
                  );
                })}
              </ul>
            )}
            <p className="mt-3 text-xs text-[var(--kp-text)]/60">Items total: <strong>PKR {itemsTotal.toLocaleString()}</strong>{form.bundlePrice && Number(form.bundlePrice) < itemsTotal ? ` · You save PKR ${(itemsTotal - Number(form.bundlePrice)).toLocaleString()}` : ""}</p>
          </div>

          {error && <p role="alert" className="text-xs text-red-700">{error}</p>}
          <div className="flex justify-end"><button disabled={saving} className="inline-flex min-h-11 items-center gap-2 rounded-full bg-[var(--kp-accent)] px-6 text-xs font-semibold text-white disabled:opacity-60">{saving ? <LoaderCircle size={15} className="animate-spin" /> : <Package size={15} />}{saving ? "Saving…" : "Save bundle"}</button></div>
        </form>
      )}

      {notice && <p role="status" className="mb-4 text-xs text-green-800">{notice}</p>}
      <Panel className="overflow-hidden">
        {loading ? <TableSkeleton /> : error && !editing ? <ErrorState message={error} onRetry={load} /> : bundles.length === 0 ? <EmptyState title="No bundles yet" hint="Group products into gift sets with combined pricing." action={<button type="button" onClick={() => setEditing(true)} className="mt-2 text-xs font-medium text-[var(--kp-accent)] underline">Create your first bundle →</button>} /> : (
          <div className="divide-y divide-[var(--kp-soft-pink)]">
            {bundles.map((b) => (
              <div key={b.id} className="flex flex-wrap items-center gap-3 p-4 sm:gap-4 sm:p-5">
                <div className="min-w-0 flex-1">
                  <h3 className="truncate font-serif-display text-base font-semibold">{b.title}</h3>
                  <p className="mt-1 text-[11px] text-[var(--kp-text)]/55">{b.items.length} product{b.items.length === 1 ? "" : "s"} · {b.items.map((i) => `${i.product?.title ?? "?"}×${i.quantity}`).join(", ").slice(0, 90)}</p>
                </div>
                <p className="text-xs font-medium">PKR {Number(b.bundlePrice).toLocaleString()}</p>
                <Badge tone={b.isActive ? "green" : "neutral"}>{b.isActive ? "Live" : "Off"}</Badge>
                <button type="button" onClick={() => startEdit(b)} className="inline-flex items-center gap-1.5 rounded-full border border-[var(--kp-soft-pink)] px-3 py-2 text-[10px] font-medium hover:bg-[var(--kp-soft-pink)]"><Pencil size={13} />Edit</button>
                <button type="button" onClick={() => setConfirmDelete(b)} className="rounded-full border border-red-200 px-3 py-2 text-[10px] font-medium text-red-700 hover:bg-red-50"><Trash2 size={13} /></button>
              </div>
            ))}
          </div>
        )}
      </Panel>

      <ConfirmDialog open={Boolean(confirmDelete)} title={`Delete "${confirmDelete?.title}"?`} onCancel={() => setConfirmDelete(null)} onConfirm={remove} />
    </div>
  );
}

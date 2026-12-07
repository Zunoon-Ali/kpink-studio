"use client";

import { useCallback, useEffect, useState } from "react";
import Image from "next/image";
import { LoaderCircle, PackagePlus, Pencil, Plus, Search, X } from "lucide-react";

type Status = "DRAFT" | "CONCEPT" | "COMING_SOON" | "PUBLISHED" | "MADE_TO_ORDER" | "OUT_OF_STOCK" | "ARCHIVED";
type ProductForm = {
  id?: string; title: string; slug: string; sku: string; shortDescription: string; description: string;
  basePrice: string; salePrice: string; status: Status; inventoryQty: string; isFeatured: boolean;
  isNewArrival: boolean; imageUrl: string; imageAlt: string; tags: string;
};
type ProductRow = { id: string; title: string; sku: string; status: Status; basePrice: number | string; salePrice: number | string | null; images: Array<{ url: string }> };
type ProductResponse = { products: ProductRow[]; total: number; page: number; pageSize: number };

const blank: ProductForm = { title: "", slug: "", sku: "", shortDescription: "", description: "", basePrice: "", salePrice: "", status: "DRAFT", inventoryQty: "0", isFeatured: false, isNewArrival: false, imageUrl: "", imageAlt: "", tags: "" };
const statusLabels: Record<Status, string> = { DRAFT: "Draft", CONCEPT: "Concept", COMING_SOON: "Coming soon", PUBLISHED: "Published", MADE_TO_ORDER: "Made to order", OUT_OF_STOCK: "Out of stock", ARCHIVED: "Archived" };

export default function AdminProductsPage() {
  const [data, setData] = useState<ProductResponse>({ products: [], total: 0, page: 1, pageSize: 20 });
  const [form, setForm] = useState<ProductForm>(blank);
  const [query, setQuery] = useState("");
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [editing, setEditing] = useState(false);

  const load = useCallback(async () => {
    setLoading(true); setError("");
    try {
      const params = new URLSearchParams({ page: String(page) });
      if (query.trim()) params.set("q", query.trim());
      const response = await fetch(`/api/admin/products?${params}`);
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || "Could not load products.");
      setData(result);
    } catch (reason: unknown) { setError(reason instanceof Error ? reason.message : "Could not load products."); }
    finally { setLoading(false); }
  }, [page, query]);

  useEffect(() => {
    const timer = window.setTimeout(() => { void load(); }, 240);
    return () => window.clearTimeout(timer);
  }, [load]);

  function startEdit(product: ProductRow & { slug?: string; shortDescription?: string | null; description?: string; inventoryQty?: number; isFeatured?: boolean; isNewArrival?: boolean; tags?: string[]; images: Array<{ url: string; altText?: string }> }) {
    setForm({ id: product.id, title: product.title, slug: product.slug || "", sku: product.sku, shortDescription: product.shortDescription || "", description: product.description || "", basePrice: String(product.basePrice), salePrice: product.salePrice == null ? "" : String(product.salePrice), status: product.status, inventoryQty: String(product.inventoryQty ?? 0), isFeatured: product.isFeatured ?? false, isNewArrival: product.isNewArrival ?? false, imageUrl: product.images[0]?.url || "", imageAlt: product.images[0]?.altText || product.title, tags: product.tags?.join(", ") || "" });
    setEditing(true); setNotice("");
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function startCreate() { setForm(blank); setEditing(true); setNotice(""); }

  async function save(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault(); setSaving(true); setError(""); setNotice("");
    const payload = {
      ...form,
      basePrice: Number(form.basePrice),
      salePrice: form.salePrice ? Number(form.salePrice) : null,
      inventoryQty: Number(form.inventoryQty),
      imageUrl: form.imageUrl.trim(),
      imageAlt: form.imageAlt.trim(),
      tags: form.tags.split(",").map((tag) => tag.trim().toLowerCase()).filter(Boolean),
    };
    try {
      const response = await fetch("/api/admin/products", { method: form.id ? "PATCH" : "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(payload) });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || "The product could not be saved.");
      setForm(blank); setEditing(false); setNotice(form.id ? "Product changes saved." : "New product added.");
      if (!form.id) setPage(1);
      await load();
    } catch (reason: unknown) { setError(reason instanceof Error ? reason.message : "The product could not be saved."); }
    finally { setSaving(false); }
  }

  const inputClass = "mt-1.5 w-full rounded-xl border border-[var(--kp-soft-pink)] bg-white px-3.5 py-2.5 text-sm outline-none focus:border-[var(--kp-accent)]";
  const labelClass = "block text-xs font-medium text-[var(--kp-text)]";

  return (
    <div className="mx-auto max-w-6xl pb-10">
      <div className="mb-7 flex flex-wrap items-end justify-between gap-4">
        <div><p className="text-xs font-semibold uppercase tracking-[.2em] text-[var(--kp-accent)]">Your handmade collection</p><h1 className="mt-2 font-serif-display text-3xl font-semibold">Products</h1><p className="mt-2 text-sm text-[var(--kp-text)]/65">Add a piece, tell its story, and choose when it appears in the shop.</p></div>
        <button type="button" onClick={startCreate} className="inline-flex items-center gap-2 rounded-full bg-[var(--kp-accent)] px-5 py-3 text-xs font-semibold text-white"><Plus size={16} />Add a piece</button>
      </div>

      {editing && <form onSubmit={save} className="mb-8 space-y-5 rounded-2xl border border-[var(--kp-soft-pink)] bg-white p-5 sm:p-7">
        <div className="flex items-start justify-between gap-4"><div><p className="text-[10px] font-semibold uppercase tracking-[.18em] text-[var(--kp-accent)]">{form.id ? "Update the details" : "A new little creation"}</p><h2 className="mt-1 font-serif-display text-2xl font-semibold">{form.id ? form.title : "Add a product"}</h2></div><button type="button" onClick={() => { setEditing(false); setForm(blank); }} aria-label="Close product form" className="rounded-full p-2 hover:bg-[var(--kp-soft-pink)]"><X size={18} /></button></div>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <label className={`${labelClass} sm:col-span-2`}>Product name<input className={inputClass} required minLength={2} maxLength={160} value={form.title} onChange={(e) => { const title = e.target.value; const slug = title.toLowerCase().trim().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, ""); const sku = `KPS-${title.toUpperCase().trim().replace(/[^A-Z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 54)}`; setForm((v) => v.id ? { ...v, title } : { ...v, title, slug, sku }); }} /></label>
          <label className={labelClass}>SKU<input className={inputClass} required minLength={2} maxLength={64} value={form.sku} onChange={(e) => setForm((v) => ({ ...v, sku: e.target.value }))} /></label>
          <label className={labelClass}>Product link / slug<input className={inputClass} required minLength={2} maxLength={160} pattern="[a-z0-9-]+" value={form.slug} onChange={(e) => setForm((v) => ({ ...v, slug: e.target.value }))} /></label>
          <label className={labelClass}>Price (PKR)<input className={inputClass} type="number" required min="0" step="1" value={form.basePrice} onChange={(e) => setForm((v) => ({ ...v, basePrice: e.target.value }))} /></label>
          <label className={labelClass}>Sale price (optional)<input className={inputClass} type="number" min="0" step="1" value={form.salePrice} onChange={(e) => setForm((v) => ({ ...v, salePrice: e.target.value }))} /></label>
          <label className={labelClass}>Availability<select className={inputClass} value={form.status} onChange={(e) => setForm((v) => ({ ...v, status: e.target.value as Status }))}>{Object.entries(statusLabels).map(([value, label]) => <option key={value} value={value}>{label}</option>)}</select></label>
          <label className={labelClass}>Stock quantity<input className={inputClass} type="number" min="0" step="1" value={form.inventoryQty} onChange={(e) => setForm((v) => ({ ...v, inventoryQty: e.target.value }))} /></label>
          <label className={`${labelClass} lg:col-span-2`}>Image URL<input className={inputClass} type="url" value={form.imageUrl} onChange={(e) => setForm((v) => ({ ...v, imageUrl: e.target.value }))} placeholder="https://…" /></label>
          <label className={`${labelClass} sm:col-span-2 lg:col-span-3`}>Short description<input className={inputClass} maxLength={300} value={form.shortDescription} onChange={(e) => setForm((v) => ({ ...v, shortDescription: e.target.value }))} placeholder="A few words customers will see on the product card" /></label>
          <label className={`${labelClass} sm:col-span-2 lg:col-span-3`}>The product story<textarea className={inputClass} rows={4} required minLength={10} value={form.description} onChange={(e) => setForm((v) => ({ ...v, description: e.target.value }))} placeholder="What makes this piece special? Add materials, sizing, and care details." /></label>
          <label className={`${labelClass} sm:col-span-2`}>Search tags<input className={inputClass} value={form.tags} onChange={(e) => setForm((v) => ({ ...v, tags: e.target.value }))} placeholder="bouquet, crochet, birthday (comma separated)" /></label>
        </div>
        <div className="flex flex-wrap gap-5 text-xs"><label className="flex items-center gap-2"><input type="checkbox" checked={form.isFeatured} onChange={(e) => setForm((v) => ({ ...v, isFeatured: e.target.checked }))} className="accent-[var(--kp-accent)]" />Feature on home</label><label className="flex items-center gap-2"><input type="checkbox" checked={form.isNewArrival} onChange={(e) => setForm((v) => ({ ...v, isNewArrival: e.target.checked }))} className="accent-[var(--kp-accent)]" />Mark as new</label></div>
        {error && <p role="alert" className="text-xs text-red-700">{error}</p>}
        <div className="flex justify-end"><button disabled={saving} className="inline-flex min-h-11 items-center gap-2 rounded-full bg-[var(--kp-accent)] px-6 text-xs font-semibold text-white disabled:opacity-60">{saving ? <LoaderCircle size={15} className="animate-spin" /> : <PackagePlus size={15} />}{saving ? "Saving…" : "Save product"}</button></div>
      </form>}

      {notice && <p role="status" className="mb-4 text-xs text-green-800">{notice}</p>}
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3"><form onSubmit={(e) => { e.preventDefault(); setPage(1); void load(); }} className="flex min-w-0 flex-1 gap-2 sm:max-w-md"><label className="flex h-11 flex-1 items-center gap-2 rounded-xl border border-[var(--kp-soft-pink)] bg-white px-3"><Search size={16} className="shrink-0 text-[var(--kp-accent)]" /><span className="sr-only">Search products</span><input value={query} onChange={(e) => { setQuery(e.target.value); setPage(1); }} maxLength={120} className="min-w-0 flex-1 bg-transparent text-sm outline-none" placeholder="Search name or SKU" /></label></form><span className="text-xs text-[var(--kp-text)]/60">{data.total} products</span></div>
      <div className="overflow-hidden rounded-2xl border border-[var(--kp-soft-pink)] bg-white">
        {loading ? <div className="flex items-center gap-2 p-8 text-sm text-[var(--kp-text)]/65"><LoaderCircle className="h-4 w-4 animate-spin" /> Loading products…</div> : error && !editing ? <p role="alert" className="p-6 text-sm text-red-700">{error}</p> : data.products.length === 0 ? <div className="p-10 text-center"><p className="font-serif-display text-xl">No products yet.</p><button type="button" onClick={startCreate} className="mt-3 text-xs text-[var(--kp-accent)] underline">Add your first piece</button></div> : <>
          <div className="divide-y divide-[var(--kp-soft-pink)]">{data.products.map((product) => <div key={product.id} className="flex items-center gap-3 p-4 sm:gap-4 sm:p-5">
            <div className="relative h-14 w-14 shrink-0 overflow-hidden rounded-xl bg-[var(--kp-cream)] sm:h-16 sm:w-16">{product.images[0]?.url && <Image src={product.images[0].url} alt="" fill sizes="64px" unoptimized className="object-cover" />}</div>
            <div className="min-w-0 flex-1"><h3 className="truncate font-serif-display text-base font-semibold">{product.title}</h3><p className="mt-1 truncate text-[10px] text-[var(--kp-text)]/55">{product.sku} · {statusLabels[product.status]}</p></div>
            <p className="hidden whitespace-nowrap text-xs font-medium sm:block">PKR {Number(product.salePrice ?? product.basePrice).toLocaleString("en-PK")}</p>
            <button type="button" onClick={() => startEdit(product as ProductRow & { slug?: string; description?: string; images: Array<{ url: string; altText?: string }> })} className="inline-flex shrink-0 items-center gap-1.5 rounded-full border border-[var(--kp-soft-pink)] px-3 py-2 text-[10px] font-medium hover:bg-[var(--kp-soft-pink)]"><Pencil size={13} />Edit</button>
          </div>)}</div>
          {Math.ceil(data.total / data.pageSize) > 1 && <div className="flex items-center justify-center gap-6 border-t border-[var(--kp-soft-pink)] p-4 text-xs"><button disabled={page <= 1} onClick={() => setPage((v) => Math.max(1, v - 1))} className="text-[var(--kp-accent)] disabled:opacity-35">← Previous</button><span className="text-[var(--kp-text)]/60">Page {page} of {Math.ceil(data.total / data.pageSize)}</span><button disabled={page >= Math.ceil(data.total / data.pageSize)} onClick={() => setPage((v) => v + 1)} className="text-[var(--kp-accent)] disabled:opacity-35">Next →</button></div>}
        </>}
      </div>
    </div>
  );
}

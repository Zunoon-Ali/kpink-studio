"use client";

import { useCallback, useEffect, useState } from "react";
import { Star, Trash2, Pencil, Plus, X } from "lucide-react";
import { AdminPageHeader, Badge, EmptyState, ErrorState, inputClass, labelClass, Panel, TableSkeleton } from "@/components/admin/ui";

type ProductOption = { id: string; title: string; slug: string };
type ReviewRow = { id: string; productId: string; customerName: string; rating: number; comment: string; isApproved: boolean; createdAt: string; product: ProductOption };
const initial = { productId: "", customerName: "", rating: 5, comment: "", isApproved: false };

export default function AdminReviewsPage() {
  const [reviews, setReviews] = useState<ReviewRow[]>([]);
  const [products, setProducts] = useState<ProductOption[]>([]);
  const [form, setForm] = useState(initial);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editing, setEditing] = useState(false);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  const load = useCallback(async () => {
    setLoading(true);
    try { const response = await fetch("/api/admin/reviews?includeProducts=1"); const data = await response.json(); if (!response.ok) throw new Error(data.error); setReviews(data.reviews); setProducts(data.products); setError(""); }
    catch (cause) { setError(cause instanceof Error ? cause.message : "Could not load reviews."); }
    finally { setLoading(false); }
  }, []);
  useEffect(() => { const timer = window.setTimeout(() => { void load(); }, 0); return () => window.clearTimeout(timer); }, [load]);

  function edit(row: ReviewRow) { setForm({ productId: row.productId, customerName: row.customerName, rating: row.rating, comment: row.comment, isApproved: row.isApproved }); setEditingId(row.id); setEditing(true); setNotice(""); }
  async function save(event: React.FormEvent) {
    event.preventDefault(); setSaving(true); setError("");
    try {
      const response = await fetch("/api/admin/reviews", { method: editingId ? "PATCH" : "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(editingId ? { ...form, id: editingId } : form) });
      const data = await response.json(); if (!response.ok) throw new Error(data.error || "Could not save review.");
      setEditing(false); setEditingId(null); setForm(initial); setNotice(editingId ? "Review updated." : "Review added."); await load();
    } catch (cause) { setError(cause instanceof Error ? cause.message : "Could not save review."); }
    finally { setSaving(false); }
  }
  async function update(id: string, action: "approve" | "delete") {
    if (action === "delete" && !window.confirm("Delete this review permanently?")) return;
    const response = await fetch("/api/admin/reviews", { method: action === "delete" ? "DELETE" : "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify(action === "delete" ? { id } : { id, isApproved: true }) });
    if (!response.ok) { const data = await response.json(); setError(data.error || "Update failed."); return; }
    setNotice(action === "approve" ? "Review approved and published." : "Review deleted."); await load();
  }

  return <div className="mx-auto max-w-6xl pb-10">
    <AdminPageHeader eyebrow="Customer voice" title="Product reviews" description="Add, edit, approve or remove reviews against a specific product. Public reviews show their star rating." actions={<button type="button" onClick={() => { setForm({ ...initial, productId: products[0]?.id ?? "" }); setEditingId(null); setEditing(true); }} className="inline-flex items-center gap-2 rounded-full bg-[var(--kp-accent)] px-5 py-3 text-xs font-semibold text-white"><Plus size={15}/> Add review</button>}/>
    {notice && <p role="status" className="mb-4 rounded-xl border border-green-200 bg-green-50 p-3 text-sm text-green-800">{notice}</p>}
    {error && <p role="alert" className="mb-4 rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-800">{error}</p>}
    {editing && <form onSubmit={save} className="admin-panel mb-6 grid gap-4 p-5 sm:grid-cols-2">
      <div className="flex items-center justify-between sm:col-span-2"><h2 className="font-serif-display text-xl font-semibold">{editingId ? "Edit review" : "Add product review"}</h2><button type="button" aria-label="Close" onClick={() => setEditing(false)}><X size={18}/></button></div>
      <label className={labelClass}>Product<select required className={inputClass} value={form.productId} onChange={(e) => setForm({ ...form, productId: e.target.value })}><option value="">Choose a product</option>{products.map((product) => <option key={product.id} value={product.id}>{product.title}</option>)}</select></label>
      <label className={labelClass}>Customer name<input required minLength={2} maxLength={80} className={inputClass} value={form.customerName} onChange={(e) => setForm({ ...form, customerName: e.target.value })}/></label>
      <label className={labelClass}>Star rating<select className={inputClass} value={form.rating} onChange={(e) => setForm({ ...form, rating: Number(e.target.value) })}>{[5,4,3,2,1].map((rating) => <option key={rating} value={rating}>{rating} stars</option>)}</select></label>
      <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={form.isApproved} onChange={(e) => setForm({ ...form, isApproved: e.target.checked })}/> Published on product page</label>
      <label className={`${labelClass} sm:col-span-2`}>Review<textarea required minLength={5} maxLength={1500} rows={4} className={inputClass} value={form.comment} onChange={(e) => setForm({ ...form, comment: e.target.value })}/></label>
      <div className="sm:col-span-2 flex justify-end"><button disabled={saving} className="rounded-full bg-[var(--kp-accent)] px-6 py-3 text-sm font-semibold text-white disabled:opacity-50">{saving ? "Saving…" : editingId ? "Save review" : "Add review"}</button></div>
    </form>}
    <Panel className="overflow-hidden">{loading ? <TableSkeleton/> : error && !reviews.length ? <ErrorState message={error} onRetry={load}/> : !reviews.length ? <EmptyState title="No reviews yet" hint="New customer reviews will appear here for approval."/> : <div className="divide-y divide-[var(--kp-soft-pink)]">{reviews.map((review) => <article key={review.id} className="p-5"><div className="flex flex-wrap items-start justify-between gap-3"><div><a href={`/products/${review.product.slug}`} target="_blank" rel="noreferrer" className="font-semibold text-[var(--kp-accent)] underline">{review.product.title}</a><p className="mt-1 text-xs text-[var(--kp-text)]/60">{review.customerName} · {review.rating}/5 · {new Date(review.createdAt).toLocaleDateString("en-PK")}</p></div><Badge tone={review.isApproved ? "green" : "amber"}>{review.isApproved ? "Published" : "Pending approval"}</Badge></div><p className="mt-3 whitespace-pre-wrap text-sm">{review.comment}</p><p className="mt-2 flex text-amber-600" aria-label={`${review.rating} out of 5 stars`}>{Array.from({ length: 5 }, (_, i) => <Star key={i} size={14} fill={i < review.rating ? "currentColor" : "none"}/>)}</p><div className="mt-4 flex flex-wrap gap-2">{!review.isApproved && <button onClick={() => void update(review.id,"approve")} className="rounded-full bg-[var(--kp-accent)] px-4 py-2 text-xs text-white">Approve</button>}<button onClick={() => edit(review)} className="inline-flex items-center gap-1 rounded-full border px-4 py-2 text-xs"><Pencil size={13}/> Edit</button><button onClick={() => void update(review.id,"delete")} className="inline-flex items-center gap-1 rounded-full border border-red-200 px-4 py-2 text-xs text-red-700"><Trash2 size={13}/> Delete</button></div></article>)}</div>}</Panel>
  </div>;
}

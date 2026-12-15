"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Image from "next/image";
import { ArrowDown, ArrowUp, ImagePlus, LoaderCircle, PackagePlus, Pencil, Plus, Search, Star, Trash2, X } from "lucide-react";
import { AdminPageHeader, Badge, EmptyState, ErrorState, Panel, TableSkeleton, ConfirmDialog, Pagination } from "@/components/admin/ui";
import { useAdminList } from "@/lib/query/hooks";
import { productVideoSource } from "@/lib/media/video-source";

type Status = "DRAFT" | "CONCEPT" | "COMING_SOON" | "PUBLISHED" | "MADE_TO_ORDER" | "OUT_OF_STOCK" | "ARCHIVED";
type GalleryImage = { url: string; altText: string; isPrimary: boolean; brightness: number; contrast: number; saturation: number; mediaType?: "image" | "video" };
type ProductForm = {
  id?: string; title: string; slug: string; sku: string; shortDescription: string; description: string;
  basePrice: string; salePrice: string; status: Status; inventoryQty: string;
  isFeatured: boolean; isNewArrival: boolean; materials: string;
  categoryId: string; collectionId: string; brandId: string;
  seoTitle: string; seoDescription: string;
  materialCost: string; labourCost: string; crafterCost: string; wrappingCost: string;
  packagingCost: string; boxingCost: string; additionalCost: string;
  tags: string; images: GalleryImage[];
};
type ProductRow = {
  id: string; title: string; sku: string; slug?: string; status: Status;
  basePrice: number | string | null; salePrice: number | string | null;
  inventoryQty?: number; isFeatured?: boolean; isNewArrival?: boolean;
  shortDescription?: string | null; description?: string; materials?: string | null;
  categoryId?: string | null; collectionId?: string | null; brandId?: string | null;
  brand?: { name: string } | null;
  seoTitle?: string | null; seoDescription?: string | null; tags?: string[];
  materialCost?: number | string | null; labourCost?: number | string | null;
  crafterCost?: number | string | null; wrappingCost?: number | string | null;
  packagingCost?: number | string | null; boxingCost?: number | string | null;
  additionalCost?: number | string | null;
  images: Array<{ url: string; altText?: string; isPrimary?: boolean; brightness?: number; contrast?: number; saturation?: number }>;
};
type ProductResponse = { products: ProductRow[]; total: number; page: number; pageSize: number };

const blank: ProductForm = {
  title: "", slug: "", sku: "", shortDescription: "", description: "",
  basePrice: "", salePrice: "", status: "DRAFT", inventoryQty: "0",
  isFeatured: false, isNewArrival: false, materials: "",
  categoryId: "", collectionId: "", brandId: "",
  seoTitle: "", seoDescription: "",
  materialCost: "", labourCost: "", crafterCost: "", wrappingCost: "",
  packagingCost: "", boxingCost: "", additionalCost: "",
  tags: "", images: [],
};
const statusLabels: Record<Status, string> = { DRAFT: "Draft", CONCEPT: "Concept", COMING_SOON: "Coming soon", PUBLISHED: "Published", MADE_TO_ORDER: "Made to order", OUT_OF_STOCK: "Out of stock", ARCHIVED: "Archived" };
const num = (v: string | number | null | undefined) => (v == null || v === "" ? 0 : Number(v));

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
  const [deleteTarget, setDeleteTarget] = useState<ProductRow | null>(null);
  const [uploading, setUploading] = useState(false);
  const [draggedImage, setDraggedImage] = useState<number | null>(null);

  const { data: categories } = useAdminList<{ id: string; name: string }> ("categories", { enabled: editing });
  const { data: collections } = useAdminList<{ id: string; name: string }> ("collections", { enabled: editing });
  const { data: brands } = useAdminList<{ id: string; name: string }> ("brands", { enabled: editing });

  const load = useCallback(async () => {
    setLoading(true); setError("");
    try {
      const params = new URLSearchParams({ page: String(page), pageSize: "20" });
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

  function startEdit(product: ProductRow) {
    setForm({
      id: product.id, title: product.title, slug: product.slug || "", sku: product.sku,
      shortDescription: product.shortDescription || "", description: product.description || "",
      basePrice: product.basePrice == null ? "" : String(product.basePrice), salePrice: product.salePrice == null ? "" : String(product.salePrice),
      status: product.status, inventoryQty: String(product.inventoryQty ?? 0),
      isFeatured: product.isFeatured ?? false, isNewArrival: product.isNewArrival ?? false,
      materials: product.materials || "",
      categoryId: product.categoryId || "", collectionId: product.collectionId || "", brandId: product.brandId || "",
      seoTitle: product.seoTitle || "", seoDescription: product.seoDescription || "",
      materialCost: product.materialCost == null ? "" : String(product.materialCost),
      labourCost: product.labourCost == null ? "" : String(product.labourCost),
      crafterCost: product.crafterCost == null ? "" : String(product.crafterCost),
      wrappingCost: product.wrappingCost == null ? "" : String(product.wrappingCost),
      packagingCost: product.packagingCost == null ? "" : String(product.packagingCost),
      boxingCost: product.boxingCost == null ? "" : String(product.boxingCost),
      additionalCost: product.additionalCost == null ? "" : String(product.additionalCost),
      tags: product.tags?.join(", ") || "",
      images: product.images.map((img) => { const isVideo = (img.altText || "").startsWith("[video]"); return { url: img.url, altText: (img.altText || "").replace(/^\[video\]\s?/, ""), mediaType: isVideo ? "video" as const : "image" as const, isPrimary: img.isPrimary ?? false, brightness: img.brightness ?? 100, contrast: img.contrast ?? 100, saturation: img.saturation ?? 100 }; }),
    });
    setEditing(true); setNotice(""); setError("");
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function startCreate() { setForm(blank); setEditing(true); setNotice(""); setError(""); }

  const costTotal = useMemo(() =>
    num(form.materialCost) + num(form.labourCost) + num(form.crafterCost) + num(form.wrappingCost) +
    num(form.packagingCost) + num(form.boxingCost) + num(form.additionalCost),
    [form.materialCost, form.labourCost, form.crafterCost, form.wrappingCost, form.packagingCost, form.boxingCost, form.additionalCost]
  );
  const sellingPrice = num(form.salePrice) || num(form.basePrice);
  const profit = sellingPrice - costTotal;
  const margin = sellingPrice > 0 ? (profit / sellingPrice) * 100 : 0;

  function setImage(index: number, patch: Partial<GalleryImage>) {
    setForm((v) => ({ ...v, images: v.images.map((img, i) => (i === index ? { ...img, ...patch } : img)) }));
  }
  function moveImage(index: number, dir: -1 | 1) {
    setForm((v) => {
      const imgs = [...v.images];
      const j = index + dir;
      if (j < 0 || j >= imgs.length) return v;
      [imgs[index], imgs[j]] = [imgs[j], imgs[index]];
      const cover = imgs.findIndex((img) => img.mediaType !== "video");
      return { ...v, images: imgs.map((img, i) => ({ ...img, isPrimary: i === cover })) };
    });
  }
  function reorderImage(from: number, to: number) {
    if (from === to) return;
    setForm((v) => { const images = [...v.images]; const [item] = images.splice(from, 1); images.splice(to, 0, item); const cover = images.findIndex((image) => image.mediaType !== "video"); return { ...v, images: images.map((image, index) => ({ ...image, isPrimary: index === cover })) }; });
  }
  function removeImage(index: number) {
    setForm((v) => { const images = v.images.filter((_, i) => i !== index); const cover = images.findIndex((img) => img.mediaType !== "video"); return { ...v, images: images.map((img, i) => ({ ...img, isPrimary: i === cover })) }; });
  }
  function updateVideoUrl(url: string) {
    setForm((current) => {
      const photos = current.images.filter((image) => image.mediaType !== "video");
      return {
        ...current,
        images: url.trim() ? [...photos, { url: url.trim(), altText: "Product video", mediaType: "video", isPrimary: false, brightness: 100, contrast: 100, saturation: 100 }] : photos,
      };
    });
  }
  async function uploadImages(files: FileList | null) {
    if (!files?.length) return;
    if (Array.from(files).some((file) => file.size > 4 * 1024 * 1024)) { setError("Each photo must be 4 MB or smaller before upload."); return; }
    if (form.images.filter((image) => image.mediaType !== "video").length + files.length > 3) { setError("A product can have up to 3 photos."); return; }
    setUploading(true); setError("");
    try {
      for (const file of Array.from(files)) {
        const fd = new FormData();
        fd.append("file", file);
        const res = await fetch("/api/admin/upload", { method: "POST", body: fd });
        const d = await res.json();
        if (!res.ok) throw new Error(d.error || "Upload failed");
        setForm((v) => ({ ...v, images: [...v.images, { url: d.url, altText: file.name, mediaType: "image", isPrimary: !v.images.some((image) => image.mediaType !== "video"), brightness: 100, contrast: 100, saturation: 100 }] }));
      }
    } catch (e) { setError(e instanceof Error ? e.message : "Upload failed"); }
    finally { setUploading(false); }
  }

  async function save(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const video = form.images.find((image) => image.mediaType === "video");
    if (video && !productVideoSource(video.url)) { setError("Use a public YouTube, Vimeo, Google Drive, TikTok, Instagram, Facebook, or direct MP4 link."); return; }
    setSaving(true); setError(""); setNotice("");
    const payload = {
      ...form,
      basePrice: form.basePrice === "" ? null : Number(form.basePrice),
      salePrice: form.salePrice ? Number(form.salePrice) : null,
      inventoryQty: Number(form.inventoryQty),
      categoryId: form.categoryId || null,
      collectionId: form.collectionId || null,
      brandId: form.brandId || null,
      materialCost: form.materialCost ? Number(form.materialCost) : null,
      labourCost: form.labourCost ? Number(form.labourCost) : null,
      crafterCost: form.crafterCost ? Number(form.crafterCost) : null,
      wrappingCost: form.wrappingCost ? Number(form.wrappingCost) : null,
      packagingCost: form.packagingCost ? Number(form.packagingCost) : null,
      boxingCost: form.boxingCost ? Number(form.boxingCost) : null,
      additionalCost: form.additionalCost ? Number(form.additionalCost) : null,
      images: form.images.map((img) => ({ ...img, altText: `${img.mediaType === "video" ? "[video] " : ""}${img.altText}`, isPrimary: img.mediaType !== "video" && img.isPrimary })),
      tags: form.tags.split(",").map((tag) => tag.trim().toLowerCase()).filter(Boolean),
    };
    delete (payload as Record<string, unknown>).imageUrl;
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

  async function removeProduct() {
    if (!deleteTarget) return;
    const res = await fetch(`/api/admin/products?id=${deleteTarget.id}`, { method: "DELETE" });
    if (res.ok) { setNotice("Product deleted."); setDeleteTarget(null); await load(); }
    else { const d = await res.json().catch(() => ({})); setError(d.error || "Delete failed"); }
  }

  const inputClass = "mt-1.5 w-full rounded-xl border border-[var(--kp-soft-pink)] bg-white px-3.5 py-2.5 text-sm outline-none focus:border-[var(--kp-accent)]";
  const labelClass = "block text-xs font-medium text-[var(--kp-text)]";
  const costFields: Array<[keyof ProductForm, string]> = [
    ["materialCost", "Material"], ["labourCost", "Labour"], ["crafterCost", "Crafter"],
    ["wrappingCost", "Wrapping"], ["packagingCost", "Packaging"], ["boxingCost", "Boxing"], ["additionalCost", "Additional"],
  ];

  return (
    <div className="mx-auto max-w-6xl pb-10">
      <AdminPageHeader eyebrow="Your handmade collection" title="Products" description="Add a piece, price it properly, and choose when it appears in the shop."
        actions={<button type="button" onClick={startCreate} className="inline-flex items-center gap-2 rounded-full bg-[var(--kp-accent)] px-5 py-3 text-xs font-semibold text-white"><Plus size={16} />Add a piece</button>} />

      {editing && (
        <form onSubmit={save} className="admin-panel mb-8 space-y-6 p-5 sm:p-7">
          <div className="flex items-start justify-between gap-4">
            <div><p className="text-[10px] font-semibold uppercase tracking-[.18em] text-[var(--kp-accent)]">{form.id ? "Update the details" : "A new little creation"}</p><h2 className="mt-1 font-serif-display text-2xl font-semibold">{form.id ? form.title : "Add a product"}</h2></div>
            <button type="button" onClick={() => { setEditing(false); setForm(blank); }} aria-label="Close product form" className="rounded-full p-2 hover:bg-[var(--kp-soft-pink)]"><X size={18} /></button>
          </div>

          <div>
            <p className="text-[10px] font-semibold uppercase tracking-[.18em] text-[var(--kp-accent)]">Product photos &amp; video</p>
            <div className="mt-3 flex flex-wrap gap-3">
              {form.images.map((img, i) => (
                <div key={`${img.url}-${i}`} draggable onDragStart={() => setDraggedImage(i)} onDragOver={(event) => event.preventDefault()} onDrop={() => { if (draggedImage !== null) reorderImage(draggedImage, i); setDraggedImage(null); }} className={`w-44 cursor-grab rounded-xl border border-[var(--kp-soft-pink)] bg-white p-2.5 ${draggedImage === i ? "opacity-50" : ""}`}>
                  <div className="group relative aspect-square overflow-hidden rounded-lg bg-[var(--kp-cream)]">
                    {img.mediaType === "video" ? (productVideoSource(img.url)?.kind === "embed" ? <iframe src={productVideoSource(img.url)?.kind === "embed" ? productVideoSource(img.url)!.src : undefined} title="Product video preview" className="h-full w-full border-0" /> : <video src={img.url} controls muted playsInline className="h-full w-full object-contain" />) : <Image src={img.url} alt={img.altText || form.title} fill sizes="160px" unoptimized style={{ filter: `brightness(${img.brightness}%) contrast(${img.contrast}%) saturate(${img.saturation}%)` }} className="object-contain p-2" />}
                    {img.isPrimary && img.mediaType !== "video" && <span className="absolute left-1 top-1 rounded-full bg-[var(--kp-accent)] p-1 text-white"><Star size={9} className="fill-current" /></span>}
                    <div className="absolute inset-x-0 bottom-0 flex justify-center gap-2 bg-black/55 py-1.5 opacity-0 transition-opacity group-hover:opacity-100">
                      <button type="button" aria-label="Move image earlier" onClick={() => moveImage(i, -1)} className="text-white"><ArrowUp size={13} /></button>
                      <button type="button" aria-label="Move image later" onClick={() => moveImage(i, 1)} className="text-white"><ArrowDown size={13} /></button>
                      <button type="button" aria-label="Remove image" onClick={() => removeImage(i)} className="text-red-300"><Trash2 size={13} /></button>
                    </div>
                  </div>
                  <label className={`${labelClass} mt-2 text-[10px]`}>Alt text<input className={inputClass} value={img.altText} maxLength={240} onChange={(e) => setImage(i, { altText: e.target.value })} /></label>
                    {img.mediaType !== "video" && (["brightness", "contrast", "saturation"] as const).map((key) => <label key={key} className="mt-2 block text-[10px] capitalize text-[var(--kp-text)]/70">{key} · {img[key]}%<input className="block w-full accent-[var(--kp-accent)]" type="range" min="0" max="200" step="1" value={img[key]} onChange={(e) => setImage(i, { [key]: Number(e.target.value) })} /></label>)}
                </div>
              ))}
              <label className={`flex h-24 w-24 cursor-pointer flex-col items-center justify-center gap-1 rounded-xl border-2 border-dashed border-[var(--kp-soft-pink)] text-[var(--kp-text)]/50 transition-colors hover:border-[var(--kp-accent)] hover:text-[var(--kp-accent)] ${uploading ? "opacity-60" : ""}`}>
                {uploading ? <LoaderCircle size={18} className="animate-spin" /> : <ImagePlus size={18} />}
                <span className="text-[9px] font-medium">{uploading ? "Uploading…" : "Add photo"}</span>
                <input type="file" accept="image/jpeg,image/png,image/webp,image/gif,image/avif" multiple className="hidden" disabled={uploading}
                onChange={(e) => { void uploadImages(e.target.files); e.target.value = ""; }} />
              </label>
            </div>
            <label className={`${labelClass} mt-4 block`}>External video URL (optional)<input className={inputClass} type="url" value={form.images.find((image) => image.mediaType === "video")?.url ?? ""} onChange={(event) => updateVideoUrl(event.target.value)} placeholder="https://youtu.be/… or a public Drive/TikTok/Instagram/Facebook link" /></label>
            <label className={`${labelClass} mt-3 block`}>External image URL (optional)<input className={inputClass} type="url" value={form.images.find((image) => image.mediaType !== "video" && /^https:\/\//i.test(image.url) && !image.url.includes("storage/v1/object"))?.url ?? ""} onChange={(event) => { const url = event.target.value.trim(); const remote = form.images.find((image) => image.mediaType !== "video" && /^https:\/\//i.test(image.url) && !image.url.includes("storage/v1/object")); if (url && !remote && form.images.filter((image) => image.mediaType !== "video").length >= 3) { setError("A product can have up to 3 photos."); return; } setForm((current) => { const currentRemote = current.images.find((image) => image.mediaType !== "video" && /^https:\/\//i.test(image.url) && !image.url.includes("storage/v1/object")); if (!url) return currentRemote ? { ...current, images: current.images.filter((image) => image !== currentRemote) } : current; const item = { url, altText: "Product image", mediaType: "image" as const, isPrimary: !current.images.some((image) => image.mediaType !== "video"), brightness: 100, contrast: 100, saturation: 100 }; return { ...current, images: currentRemote ? current.images.map((image) => image === currentRemote ? { ...currentRemote, url } : image) : [...current.images, item] }; }); }} placeholder="https://… (public image URL)" /></label>
            <p className="mt-2 text-[10px] text-[var(--kp-text)]/55">Add up to 3 photos; each file upload accepts up to 4 MB and is optimized to WebP under 250 KB. Public external image URLs do not use your bucket. Video is embedded from YouTube, Vimeo, Google Drive, TikTok, Instagram, Facebook, or a direct MP4 URL; no video file is stored.</p>
          </div>

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            <label className={`${labelClass} sm:col-span-2`}>Product name<input className={inputClass} required minLength={2} maxLength={160} value={form.title} onChange={(e) => { const title = e.target.value; const slug = title.toLowerCase().trim().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, ""); const sku = `KPS-${title.toUpperCase().trim().replace(/[^A-Z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 54)}`; setForm((v) => v.id ? { ...v, title } : { ...v, title, slug, sku }); }} /></label>
            <label className={labelClass}>SKU<input className={inputClass} required minLength={2} maxLength={64} value={form.sku} onChange={(e) => setForm((v) => ({ ...v, sku: e.target.value }))} /></label>
            <label className={labelClass}>Product link / slug<input className={inputClass} required minLength={2} maxLength={160} pattern="[a-z0-9\-]+" value={form.slug} onChange={(e) => setForm((v) => ({ ...v, slug: e.target.value }))} /></label>
            <label className={labelClass}>Category<select className={inputClass} value={form.categoryId} onChange={(e) => setForm((v) => ({ ...v, categoryId: e.target.value }))}><option value="">Uncategorized</option>{categories?.items.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}</select></label>
            <label className={labelClass}>Collection<select className={inputClass} value={form.collectionId} onChange={(e) => setForm((v) => ({ ...v, collectionId: e.target.value }))}><option value="">None</option>{collections?.items.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}</select></label>
            <label className={labelClass}>Brand<select className={inputClass} value={form.brandId} onChange={(e) => setForm((v) => ({ ...v, brandId: e.target.value }))}><option value="">No brand</option>{brands?.items.map((brand) => <option key={brand.id} value={brand.id}>{brand.name}</option>)}</select></label>
            <label className={labelClass}>Selling price (PKR)<input className={inputClass} type="number" min="0" step="1" value={form.basePrice} onChange={(e) => setForm((v) => ({ ...v, basePrice: e.target.value }))} placeholder="Optional — leave blank if price is on request" /></label>
            <label className={labelClass}>Compare-at / sale price<input className={inputClass} type="number" min="0" step="1" value={form.salePrice} onChange={(e) => setForm((v) => ({ ...v, salePrice: e.target.value }))} placeholder="Optional — shows discount" /></label>
            <label className={labelClass}>Availability<select className={inputClass} value={form.status} onChange={(e) => setForm((v) => ({ ...v, status: e.target.value as Status }))}>{Object.entries(statusLabels).map(([value, label]) => <option key={value} value={value}>{label}</option>)}</select></label>
            <label className={labelClass}>Stock quantity<input className={inputClass} type="number" min="0" step="1" value={form.inventoryQty} onChange={(e) => setForm((v) => ({ ...v, inventoryQty: e.target.value }))} /></label>
            <label className={`${labelClass} sm:col-span-2 lg:col-span-3`}>Short description<input className={inputClass} maxLength={300} value={form.shortDescription} onChange={(e) => setForm((v) => ({ ...v, shortDescription: e.target.value }))} placeholder="A few words customers will see on the product card" /></label>
            <label className={`${labelClass} sm:col-span-2 lg:col-span-3`}>The product story<textarea className={inputClass} rows={4} required minLength={10} value={form.description} onChange={(e) => setForm((v) => ({ ...v, description: e.target.value }))} placeholder="What makes this piece special? Add materials, sizing, and care details." /></label>
            <label className={labelClass}>Materials<input className={inputClass} maxLength={300} value={form.materials} onChange={(e) => setForm((v) => ({ ...v, materials: e.target.value }))} placeholder="Chenille stems, satin ribbon…" /></label>
            <label className={`${labelClass} sm:col-span-2`}>Search tags<input className={inputClass} value={form.tags} onChange={(e) => setForm((v) => ({ ...v, tags: e.target.value }))} placeholder="bouquet, crochet, birthday (comma separated)" /></label>
          </div>

          <div className="rounded-2xl border border-[var(--kp-soft-pink)] p-5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="text-[10px] font-semibold uppercase tracking-[.18em] text-[var(--kp-accent)]">Costing &amp; margin</p>
              <div className="flex flex-wrap gap-4 text-xs">
                <span className="text-[var(--kp-text)]/60">Total cost: <strong className="text-[var(--kp-text)]">PKR {costTotal.toLocaleString()}</strong></span>
                <span className="text-[var(--kp-text)]/60">Profit: <strong className={profit >= 0 ? "text-emerald-700" : "text-red-700"}>PKR {profit.toLocaleString()}</strong></span>
                <span className="text-[var(--kp-text)]/60">Margin: <strong>{margin.toFixed(1)}%</strong></span>
              </div>
            </div>
            <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {costFields.map(([key, label]) => (
                <label key={key} className={labelClass}>{label}<input className={inputClass} type="number" min="0" step="any" value={String(form[key] ?? "")} onChange={(e) => setForm((v) => ({ ...v, [key]: e.target.value }))} placeholder="0" /></label>
              ))}
            </div>
          </div>

          <div className="rounded-2xl border border-[var(--kp-soft-pink)] p-5">
            <p className="text-[10px] font-semibold uppercase tracking-[.18em] text-[var(--kp-accent)]">SEO</p>
            <div className="mt-4 grid gap-4 sm:grid-cols-2">
              <label className={labelClass}>SEO title<input className={inputClass} maxLength={160} value={form.seoTitle} onChange={(e) => setForm((v) => ({ ...v, seoTitle: e.target.value }))} placeholder={form.title} /></label>
              <label className={labelClass}>SEO description<input className={inputClass} maxLength={320} value={form.seoDescription} onChange={(e) => setForm((v) => ({ ...v, seoDescription: e.target.value }))} placeholder={form.shortDescription || form.description.slice(0, 120)} /></label>
            </div>
          </div>

          <div className="flex flex-wrap gap-5 text-xs">
            <label className="flex items-center gap-2"><input type="checkbox" checked={form.isFeatured} onChange={(e) => setForm((v) => ({ ...v, isFeatured: e.target.checked }))} className="accent-[var(--kp-accent)]" />Feature on home</label>
            <label className="flex items-center gap-2"><input type="checkbox" checked={form.isNewArrival} onChange={(e) => setForm((v) => ({ ...v, isNewArrival: e.target.checked }))} className="accent-[var(--kp-accent)]" />Mark as new</label>
          </div>
          {error && <p role="alert" className="text-xs text-red-700">{error}</p>}
          <div className="flex justify-end"><button disabled={saving || uploading} className="inline-flex min-h-11 items-center gap-2 rounded-full bg-[var(--kp-accent)] px-6 text-xs font-semibold text-white disabled:opacity-60">{saving ? <LoaderCircle size={15} className="animate-spin" /> : <PackagePlus size={15} />}{saving ? "Saving…" : "Save product"}</button></div>
        </form>
      )}

      {notice && <p role="status" className="mb-4 text-xs text-green-800">{notice}</p>}
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <form onSubmit={(e) => { e.preventDefault(); setPage(1); void load(); }} className="flex min-w-0 flex-1 gap-2 sm:max-w-md">
          <label className="flex h-11 flex-1 items-center gap-2 rounded-xl border border-[var(--kp-soft-pink)] bg-white px-3">
            <Search size={16} className="shrink-0 text-[var(--kp-accent)]" /><span className="sr-only">Search products</span>
            <input value={query} onChange={(e) => { setQuery(e.target.value); setPage(1); }} maxLength={120} className="min-w-0 flex-1 bg-transparent text-sm outline-none" placeholder="Search name or SKU" />
          </label>
        </form>
        <span className="text-xs text-[var(--kp-text)]/60">{data.total} products</span>
      </div>
      <Panel className="overflow-hidden">
        {loading ? <TableSkeleton /> : error && !editing ? <ErrorState message={error} onRetry={load} /> : data.products.length === 0 ? (
          <EmptyState title="No products yet" hint="Add your first handmade piece to start selling." action={<button type="button" onClick={startCreate} className="mt-2 text-xs font-medium text-[var(--kp-accent)] underline">Add your first piece →</button>} />
        ) : (
          <>
            <div className="divide-y divide-[var(--kp-soft-pink)]">
              {data.products.map((product) => (
                <div key={product.id} className="flex items-center gap-3 p-4 sm:gap-4 sm:p-5">
                  <div className="relative h-14 w-14 shrink-0 overflow-hidden rounded-xl bg-[var(--kp-cream)] sm:h-16 sm:w-16">
                    {product.images[0]?.url && <Image src={product.images[0].url} alt="" fill sizes="64px" unoptimized className="object-cover" />}
                  </div>
                  <div className="min-w-0 flex-1">
                    <h3 className="truncate font-serif-display text-base font-semibold">{product.title}</h3>
                    <p className="mt-1 truncate text-[10px] text-[var(--kp-text)]/55">{product.sku} · {statusLabels[product.status]}</p>
                  </div>
                  <div className="hidden text-right sm:block">
                    {product.salePrice != null || product.basePrice != null ? (
                      <>
                        <p className="text-xs font-medium">PKR {Number(product.salePrice ?? product.basePrice).toLocaleString("en-PK")}</p>
                        {product.salePrice != null && product.basePrice != null && <p className="text-[10px] text-[var(--kp-text)]/50 line-through">PKR {Number(product.basePrice).toLocaleString("en-PK")}</p>}
                      </>
                    ) : (
                      <p className="text-[10px] font-medium text-[var(--kp-accent)]">Request price on WhatsApp</p>
                    )}
                  </div>
                  <Badge tone={product.status === "PUBLISHED" ? "green" : "neutral"}>{statusLabels[product.status]}</Badge>
                  <button type="button" onClick={() => startEdit(product)} className="inline-flex shrink-0 items-center gap-1.5 rounded-full border border-[var(--kp-soft-pink)] px-3 py-2 text-[10px] font-medium hover:bg-[var(--kp-soft-pink)]"><Pencil size={13} />Edit</button>
                  <button type="button" onClick={() => setDeleteTarget(product)} aria-label="Delete product" className="shrink-0 rounded-full border border-red-200 px-3 py-2 text-[10px] font-medium text-red-700 hover:bg-red-50"><Trash2 size={13} /></button>
                </div>
              ))}
            </div>
            <Pagination page={page} pageSize={data.pageSize} total={data.total} onPage={setPage} />
          </>
        )}
      </Panel>

      <ConfirmDialog open={Boolean(deleteTarget)} title={`Delete "${deleteTarget?.title}"?`} body="The product and its images will be removed from the catalog." onCancel={() => setDeleteTarget(null)} onConfirm={removeProduct} />
    </div>
  );
}

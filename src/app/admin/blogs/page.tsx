"use client";

import { useCallback, useEffect, useState } from "react";
import { ExternalLink, LoaderCircle, Pencil, Trash2, X } from "lucide-react";
import Link from "next/link";
import Image from "next/image";
import { AdminPageHeader, Badge, EmptyState, ErrorState, ImageUploadField, inputClass, labelClass, Panel, TableSkeleton, ConfirmDialog } from "@/components/admin/ui";

interface BlogPostItem {
  id: string; title: string; slug: string; category: string; isPublished: boolean;
  excerpt: string; content: string; coverImageUrl?: string | null;
  seoTitle?: string | null; seoDescription?: string | null; publishedAt?: string | null;
}

const blank = { title: "", slug: "", excerpt: "", content: "", category: "Gifting Guides", coverImageUrl: "", seoTitle: "", seoDescription: "", isPublished: true };

export default function AdminBlogsPage() {
  const [posts, setPosts] = useState<BlogPostItem[]>([]);
  const [form, setForm] = useState(blank);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editing, setEditing] = useState(false);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [confirmDelete, setConfirmDelete] = useState<BlogPostItem | null>(null);

  const load = useCallback(async () => {
    setLoading(true); setError("");
    try {
      const res = await fetch("/api/admin/blogs");
      const d = await res.json();
      if (!res.ok) throw new Error(d.error || "Could not load posts.");
      setPosts(Array.isArray(d) ? d : d.items ?? []);
    } catch (e) { setError(e instanceof Error ? e.message : "Could not load posts."); }
    finally { setLoading(false); }
  }, []);

  useEffect(() => {
    const timer = window.setTimeout(() => { void load(); }, 0);
    return () => window.clearTimeout(timer);
  }, [load]);

  function startEdit(p: BlogPostItem) {
    setForm({ title: p.title, slug: p.slug, excerpt: p.excerpt, content: p.content, category: p.category, coverImageUrl: p.coverImageUrl ?? "", seoTitle: p.seoTitle ?? "", seoDescription: p.seoDescription ?? "", isPublished: p.isPublished });
    setEditingId(p.id); setEditing(true); setNotice(""); setError("");
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  async function save(e: React.FormEvent) {
    e.preventDefault(); setSaving(true); setError(""); setNotice("");
    const payload = {
      ...form,
      slug: form.slug || form.title.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, ""),
      coverImageUrl: form.coverImageUrl || null,
      seoTitle: form.seoTitle || null,
      seoDescription: form.seoDescription || null,
    };
    try {
      const res = await fetch("/api/admin/blogs", {
        method: editingId ? "PATCH" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(editingId ? { ...payload, id: editingId } : payload),
      });
      const d = await res.json();
      if (!res.ok) throw new Error(d.error || "Save failed");
      setEditing(false); setForm(blank); setEditingId(null);
      setNotice(editingId ? "Post updated." : "Post published.");
      await load();
    } catch (err) { setError(err instanceof Error ? err.message : "Save failed"); }
    finally { setSaving(false); }
  }

  async function togglePublish(p: BlogPostItem) {
    await fetch("/api/admin/blogs", { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ id: p.id, isPublished: !p.isPublished }) });
    await load();
  }

  async function remove() {
    if (!confirmDelete) return;
    const res = await fetch(`/api/admin/blogs?id=${confirmDelete.id}`, { method: "DELETE" });
    if (res.ok) { setNotice("Post deleted."); setConfirmDelete(null); await load(); }
    else setError("Delete failed");
  }

  return (
    <div className="mx-auto max-w-5xl pb-10">
      <AdminPageHeader eyebrow="Studio Journal" title="Blogs & Stories" description="Journal articles and blog posts share one publishing system. Add a cover image here; published stories appear in the Journal and on the homepage."
        actions={<button type="button" onClick={() => { setForm(blank); setEditingId(null); setEditing(true); setNotice(""); }} className="inline-flex items-center gap-2 rounded-full bg-[var(--kp-accent)] px-5 py-3 text-xs font-semibold text-white">Write a story</button>} />

      {editing && (
        <form onSubmit={save} className="admin-panel mb-8 space-y-5 p-5 sm:p-7">
          <div className="flex items-start justify-between"><div><p className="text-[10px] font-semibold uppercase tracking-[.18em] text-[var(--kp-accent)]">{editingId ? "Edit story" : "New story"}</p><h2 className="mt-1 font-serif-display text-2xl font-semibold">{form.title || "Untitled"}</h2></div><button type="button" onClick={() => setEditing(false)} className="rounded-full p-2 hover:bg-[var(--kp-soft-pink)]"><X size={18} /></button></div>
          <div className="grid gap-4 sm:grid-cols-2">
            <label className={labelClass}>Title<input className={inputClass} required minLength={2} value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} /></label>
            <label className={labelClass}>Slug<input className={inputClass} value={form.slug} onChange={(e) => setForm({ ...form, slug: e.target.value })} placeholder="auto from title" /></label>
            <label className={labelClass}>Category<input className={inputClass} value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })} /></label>
            <label className={`${labelClass} flex items-end gap-2 pb-1`}><input type="checkbox" checked={form.isPublished} onChange={(e) => setForm({ ...form, isPublished: e.target.checked })} className="h-4 w-4 accent-[var(--kp-accent)]" />Published</label>
          </div>
          <label className={`${labelClass} block`}>Excerpt<input className={inputClass} required minLength={5} value={form.excerpt} onChange={(e) => setForm({ ...form, excerpt: e.target.value })} /></label>
          <label className={`${labelClass} block`}>Content<textarea className={inputClass} required minLength={10} rows={8} value={form.content} onChange={(e) => setForm({ ...form, content: e.target.value })} placeholder="Write your story here…" /></label>
          <div className="grid gap-4 sm:grid-cols-2">
            <ImageUploadField label="Cover image" value={form.coverImageUrl} onChange={(url) => setForm((v) => ({ ...v, coverImageUrl: url }))} />
            <div className="space-y-4">
              <label className={labelClass}>SEO title<input className={inputClass} maxLength={160} value={form.seoTitle} onChange={(e) => setForm({ ...form, seoTitle: e.target.value })} /></label>
              <label className={labelClass}>SEO description<input className={inputClass} maxLength={320} value={form.seoDescription} onChange={(e) => setForm({ ...form, seoDescription: e.target.value })} /></label>
            </div>
          </div>
          {error && <p role="alert" className="text-xs text-red-700">{error}</p>}
          <div className="flex justify-end"><button disabled={saving} className="inline-flex min-h-11 items-center gap-2 rounded-full bg-[var(--kp-accent)] px-6 text-xs font-semibold text-white disabled:opacity-60">{saving ? <LoaderCircle size={15} className="animate-spin" /> : null}{saving ? "Saving…" : editingId ? "Save changes" : "Publish story"}</button></div>
        </form>
      )}

      {notice && <p role="status" className="mb-4 text-xs text-green-800">{notice}</p>}
      <Panel className="overflow-hidden">
        {loading ? <TableSkeleton /> : error && !editing ? <ErrorState message={error} onRetry={load} /> : posts.length === 0 ? <EmptyState title="No stories yet" hint="Write your first studio journal entry." action={<button type="button" onClick={() => setEditing(true)} className="mt-2 text-xs font-medium text-[var(--kp-accent)] underline">Write a story →</button>} /> : (
          <div className="divide-y divide-[var(--kp-soft-pink)]">
            {posts.map((p) => (
              <div key={p.id} className="flex flex-wrap items-center gap-3 p-4 sm:gap-4 sm:p-5">
                {p.coverImageUrl ? <Image src={p.coverImageUrl} alt="" width={72} height={72} className="h-16 w-16 rounded-xl object-cover" /> : <div className="flex h-16 w-16 items-center justify-center rounded-xl bg-[var(--kp-soft-pink)] text-[10px] text-[var(--kp-accent)]">No cover</div>}
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="font-serif-display text-base font-semibold">{p.title}</h3>
                    <Badge tone={p.isPublished ? "green" : "neutral"}>{p.isPublished ? "Live" : "Draft"}</Badge>
                  </div>
                  <p className="mt-1 text-[11px] text-[var(--kp-text)]/55">{p.category} · /blog/{p.slug}</p>
                </div>
                <Link href={`/blog/${p.slug}`} target="_blank" className="rounded-full p-2 text-[var(--kp-text)]/50 hover:bg-[var(--kp-soft-pink)]/50" aria-label="View post"><ExternalLink size={15} /></Link>
                <button type="button" onClick={() => togglePublish(p)} className="rounded-full border border-[var(--kp-soft-pink)] px-3 py-1.5 text-[10px] font-medium hover:bg-[var(--kp-soft-pink)]/50">{p.isPublished ? "Unpublish" : "Publish"}</button>
                <button type="button" onClick={() => startEdit(p)} className="inline-flex items-center gap-1.5 rounded-full border border-[var(--kp-soft-pink)] px-3 py-1.5 text-[10px] font-medium hover:bg-[var(--kp-soft-pink)]/50"><Pencil size={12} />Edit</button>
                <button type="button" onClick={() => setConfirmDelete(p)} className="rounded-full border border-red-200 px-3 py-1.5 text-[10px] font-medium text-red-700 hover:bg-red-50"><Trash2 size={12} /></button>
              </div>
            ))}
          </div>
        )}
      </Panel>

      <ConfirmDialog open={Boolean(confirmDelete)} title={`Delete "${confirmDelete?.title}"?`} onCancel={() => setConfirmDelete(null)} onConfirm={remove} />
    </div>
  );
}

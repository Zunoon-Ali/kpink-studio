"use client";

import { useCallback, useRef, useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { ImagePlus, LoaderCircle, Trash2 } from "lucide-react";
import { AdminPageHeader, EmptyState, ErrorState, Panel, TableSkeleton, ConfirmDialog } from "@/components/admin/ui";
import { useAdminResource } from "@/lib/query/hooks";

interface MediaItem { id: string; fileName: string; url: string; mimeType: string; sizeBytes: number; altText: string | null; createdAt: string }

export default function AdminMediaPage() {
  const qc = useQueryClient();
  const [page, setPage] = useState(1);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [confirmDelete, setConfirmDelete] = useState<MediaItem | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const { data, isLoading, isError, error: qErr, refetch } = useAdminResource<MediaItem>("media", { page, pageSize: 24 });

  const upload = useCallback(async (file: File) => {
    if (file.size > 4 * 1024 * 1024) { setError("Image must be 4 MB or smaller before upload."); return; }
    setUploading(true); setError(""); setNotice("");
    try {
      const form = new FormData();
      form.append("file", file);
      const res = await fetch("/api/admin/upload", { method: "POST", body: form });
      const d = await res.json();
      if (!res.ok) throw new Error(d.error || "Upload failed");
      setNotice(`Uploaded ${file.name}`);
      qc.invalidateQueries({ queryKey: ["admin", "media"] });
    } catch (e) { setError(e instanceof Error ? e.message : "Upload failed"); }
    finally { setUploading(false); }
  }, [qc]);

  async function remove() {
    if (!confirmDelete) return;
    const res = await fetch(`/api/admin/upload?id=${confirmDelete.id}`, { method: "DELETE" });
    if (res.ok) { setNotice("File deleted."); setConfirmDelete(null); qc.invalidateQueries({ queryKey: ["admin", "media"] }); }
    else { const d = await res.json(); setError(d.error || "Delete failed"); }
  }

  const items = data?.items ?? [];
  const total = data?.total ?? 0;
  const pages = Math.max(1, Math.ceil(total / 24));

  return (
    <div className="mx-auto max-w-6xl pb-10">
      <AdminPageHeader eyebrow="Library" title="Media" description="Images up to 4 MB are optimized to WebP under 250 KB before storage."
        actions={
          <button type="button" onClick={() => document.getElementById("media-file-input")?.click()} disabled={uploading} className="inline-flex items-center gap-2 rounded-full bg-[var(--kp-accent)] px-5 py-3 text-xs font-semibold text-white disabled:opacity-60">
            {uploading ? <LoaderCircle size={16} className="animate-spin" /> : <ImagePlus size={16} />} {uploading ? "Uploading…" : "Upload image"}
          </button>
        } />
      <input id="media-file-input" ref={inputRef} type="file" accept="image/jpeg,image/png,image/webp,image/gif,image/avif" className="hidden"
        onChange={(e) => { const f = e.target.files?.[0]; if (f) void upload(f); e.target.value = ""; }} />

      {error && <p role="alert" className="mb-4 text-xs text-red-700">{error}</p>}
      {notice && <p role="status" className="mb-4 text-xs text-green-800">{notice}</p>}

      <Panel className="overflow-hidden">
        {isLoading ? <TableSkeleton rows={6} /> : isError ? <ErrorState message={qErr?.message || "Could not load media."} onRetry={() => refetch()} /> : items.length === 0 ? (
          <EmptyState title="No uploads yet" hint="Upload product photos, banners and story images — they'll be stored here permanently." action={
            <button type="button" onClick={() => document.getElementById("media-file-input")?.click()} className="mt-2 text-xs font-medium text-[var(--kp-accent)] underline">Upload your first image →</button>
          } />
        ) : (
          <>
            <div className="grid grid-cols-2 gap-4 p-5 sm:grid-cols-3 lg:grid-cols-4">
              {items.map((m) => (
                <figure key={m.id} className="group relative overflow-hidden rounded-xl border border-[var(--kp-soft-pink)] bg-[var(--kp-cream)]">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={m.url} alt={m.altText || m.fileName} className="aspect-square w-full object-cover" loading="lazy" />
                  <figcaption className="truncate px-2.5 py-2 text-[10px] text-[var(--kp-text)]/70" title={m.fileName}>{m.fileName}</figcaption>
                  <button type="button" onClick={() => setConfirmDelete(m)} aria-label={`Delete ${m.fileName}`}
                    className="absolute right-2 top-2 rounded-full bg-white/90 p-1.5 text-red-600 opacity-0 shadow transition-opacity group-hover:opacity-100 hover:bg-red-50">
                    <Trash2 size={13} />
                  </button>
                  <button type="button" onClick={() => { navigator.clipboard?.writeText(m.url); setNotice(`Copied ${m.url}`); }} title="Copy URL"
                    className="absolute bottom-2 right-2 rounded-md bg-[var(--kp-text)]/80 px-2 py-1 text-[9px] font-medium text-white opacity-0 transition-opacity group-hover:opacity-100">
                    Copy URL
                  </button>
                </figure>
              ))}
            </div>
            {pages > 1 && (
              <div className="flex items-center justify-center gap-5 border-t border-[var(--kp-soft-pink)] p-4 text-xs">
                <button disabled={page <= 1} onClick={() => setPage((p) => p - 1)} className="text-[var(--kp-accent)] disabled:opacity-35">← Previous</button>
                <span className="text-[var(--kp-text)]/60">Page {page} of {pages}</span>
                <button disabled={page >= pages} onClick={() => setPage((p) => p + 1)} className="text-[var(--kp-accent)] disabled:opacity-35">Next →</button>
              </div>
            )}
          </>
        )}
      </Panel>

      <ConfirmDialog open={Boolean(confirmDelete)} title={`Delete ${confirmDelete?.fileName}?`} body="The file will be removed from storage." onCancel={() => setConfirmDelete(null)} onConfirm={remove} />
    </div>
  );
}

"use client";

import {
  useCallback,
  useRef,
  useState,
  type ReactNode,
} from "react";
import {
  AlertTriangle,
  Inbox,
  LoaderCircle,
  Pencil,
  Plus,
  Search,
  Trash2,
  Upload,
  X,
} from "lucide-react";
import {
  useAdminResource,
  useResourceMutation,
  type PagedResult,
} from "@/lib/query/hooks";

export const inputClass =
  "mt-1.5 w-full rounded-xl border border-[var(--kp-soft-pink)] bg-white px-3.5 py-2.5 text-sm outline-none transition focus:border-[var(--kp-accent)]";
export const labelClass = "block text-xs font-medium text-[var(--kp-text)]";

export function AdminPageHeader({
  eyebrow,
  title,
  description,
  actions,
}: {
  eyebrow: string;
  title: string;
  description?: string;
  actions?: ReactNode;
}) {
  return (
    <div className="mb-7 flex flex-wrap items-end justify-between gap-4">
      <div>
        <p className="text-xs font-semibold uppercase tracking-[.2em] text-[var(--kp-accent)]">
          {eyebrow}
        </p>
        <h1 className="mt-2 font-serif-display text-3xl font-semibold">{title}</h1>
        {description && (
          <p className="mt-2 max-w-2xl text-sm text-[var(--kp-text)]/65">{description}</p>
        )}
      </div>
      {actions}
    </div>
  );
}

export function Panel({
  children,
  className = "",
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <div className={`admin-panel ${className}`}>
      {children}
    </div>
  );
}

export function KpiCard({
  label,
  value,
  icon: Icon,
  hint,
}: {
  label: string;
  value: ReactNode;
  icon?: React.ComponentType<{ className?: string }>;
  hint?: string;
}) {
  return (
    <div className="rounded-2xl border border-[var(--kp-soft-pink)] bg-white p-5 shadow-sm">
      <div className="flex items-center justify-between">
        <span className="text-[11px] font-semibold uppercase tracking-wider text-[var(--kp-text)]/60">
          {label}
        </span>
        {Icon && (
          <span className="flex h-8 w-8 items-center justify-center rounded-full bg-[var(--kp-soft-pink)] text-[var(--kp-accent)]">
            <Icon className="h-4 w-4" />
          </span>
        )}
      </div>
      <p className="mt-2 font-serif-display text-2xl font-semibold text-[var(--kp-text)]">
        {value}
      </p>
      {hint && <p className="mt-1 text-[11px] text-[var(--kp-text)]/55">{hint}</p>}
    </div>
  );
}

export function Badge({
  children,
  tone = "neutral",
}: {
  children: ReactNode;
  tone?: "neutral" | "green" | "amber" | "red" | "pink";
}) {
  const tones: Record<string, string> = {
    neutral: "bg-[var(--kp-soft-pink)]/70 text-[var(--kp-text)]",
    green: "bg-emerald-100 text-emerald-800",
    amber: "bg-amber-100 text-amber-800",
    red: "bg-red-100 text-red-800",
    pink: "bg-[var(--kp-soft-pink)] text-[var(--kp-accent)]",
  };
  return (
    <span
      className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-[11px] font-medium ${tones[tone]}`}
    >
      {children}
    </span>
  );
}

export function EmptyState({
  title,
  hint,
  action,
}: {
  title: string;
  hint?: string;
  action?: ReactNode;
}) {
  return (
    <div className="flex flex-col items-center gap-2 p-10 text-center">
      <Inbox className="h-8 w-8 text-[var(--kp-text)]/30" />
      <p className="font-serif-display text-lg font-semibold">{title}</p>
      {hint && <p className="max-w-sm text-xs text-[var(--kp-text)]/60">{hint}</p>}
      {action}
    </div>
  );
}

export function ErrorState({
  message,
  onRetry,
}: {
  message: string;
  onRetry?: () => void;
}) {
  return (
    <div className="flex flex-col items-center gap-3 p-10 text-center">
      <AlertTriangle className="h-8 w-8 text-red-500" />
      <p className="text-sm text-red-700">{message}</p>
      {onRetry && (
        <button
          type="button"
          onClick={onRetry}
          className="rounded-full border border-[var(--kp-soft-pink)] px-4 py-2 text-xs font-medium hover:bg-[var(--kp-soft-pink)]/50"
        >
          Try again
        </button>
      )}
    </div>
  );
}

export function TableSkeleton({ rows = 5 }: { rows?: number }) {
  return (
    <div className="divide-y divide-[var(--kp-soft-pink)]">
      {Array.from({ length: rows }).map((_, i) => (
        <div key={i} className="flex items-center gap-4 p-5">
          <div className="h-10 w-10 animate-pulse rounded-xl bg-[var(--kp-soft-pink)]/60" />
          <div className="flex-1 space-y-2">
            <div className="h-3 w-1/3 animate-pulse rounded bg-[var(--kp-soft-pink)]/60" />
            <div className="h-2.5 w-1/5 animate-pulse rounded bg-[var(--kp-soft-pink)]/40" />
          </div>
          <div className="h-7 w-16 animate-pulse rounded-full bg-[var(--kp-soft-pink)]/50" />
        </div>
      ))}
    </div>
  );
}

export function SearchInput({
  value,
  onChange,
  placeholder = "Search…",
}: {
  value: string;
  onChange: (v: string) => void;
  placeholder?: string;
}) {
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  return (
    <label className="flex h-10 min-w-0 flex-1 items-center gap-2 rounded-xl border border-[var(--kp-soft-pink)] bg-white px-3 sm:max-w-xs">
      <Search size={15} className="shrink-0 text-[var(--kp-accent)]" />
      <span className="sr-only">{placeholder}</span>
      <input
        value={value}
        onChange={(e) => {
          if (timer.current) clearTimeout(timer.current);
          timer.current = setTimeout(() => onChange(e.target.value), 300);
        }}
        maxLength={120}
        placeholder={placeholder}
        className="min-w-0 flex-1 bg-transparent text-sm outline-none"
      />
    </label>
  );
}

export function Pagination({
  page,
  pageSize,
  total,
  onPage,
}: {
  page: number;
  pageSize: number;
  total: number;
  onPage: (p: number) => void;
}) {
  const pages = Math.max(1, Math.ceil(total / pageSize));
  if (pages <= 1) return null;
  return (
    <div className="flex items-center justify-center gap-5 border-t border-[var(--kp-soft-pink)] p-4 text-xs">
      <button
        type="button"
        disabled={page <= 1}
        onClick={() => onPage(page - 1)}
        className="font-medium text-[var(--kp-accent)] disabled:opacity-35"
      >
        ← Previous
      </button>
      <span className="text-[var(--kp-text)]/60">
        Page {page} of {pages}
      </span>
      <button
        type="button"
        disabled={page >= pages}
        onClick={() => onPage(page + 1)}
        className="font-medium text-[var(--kp-accent)] disabled:opacity-35"
      >
        Next →
      </button>
    </div>
  );
}

export function ConfirmDialog({
  open,
  title,
  body,
  confirmLabel = "Delete",
  onConfirm,
  onCancel,
  busy,
}: {
  open: boolean;
  title: string;
  body?: string;
  confirmLabel?: string;
  onConfirm: () => void;
  onCancel: () => void;
  busy?: boolean;
}) {
  if (!open) return null;
  return (
    <div
      role="alertdialog"
      aria-modal="true"
      className="fixed inset-0 z-[70] flex items-center justify-center bg-black/45 p-4 backdrop-blur-sm"
    >
      <div className="w-full max-w-sm rounded-2xl border border-[var(--kp-soft-pink)] bg-white p-6 shadow-2xl">
        <h3 className="font-serif-display text-lg font-semibold text-[var(--kp-text)]">
          {title}
        </h3>
        {body && <p className="mt-2 text-sm text-[var(--kp-text)]/65">{body}</p>}
        <div className="mt-5 flex justify-end gap-2">
          <button
            type="button"
            onClick={onCancel}
            className="rounded-full border border-[var(--kp-soft-pink)] px-4 py-2 text-xs font-medium hover:bg-[var(--kp-soft-pink)]/50"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={onConfirm}
            disabled={busy}
            className="inline-flex items-center gap-1.5 rounded-full bg-red-600 px-4 py-2 text-xs font-semibold text-white disabled:opacity-60"
          >
            {busy && <LoaderCircle size={13} className="animate-spin" />}
            {confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
}

export function ImageUploadField({
  value,
  onChange,
  label = "Image",
}: {
  value: string;
  onChange: (url: string) => void;
  label?: string;
}) {
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState("");
  const inputRef = useRef<HTMLInputElement>(null);

  async function handleFile(file: File) {
    if (file.size > 4 * 1024 * 1024) {
      setError("Image must be 4 MB or smaller before upload.");
      return;
    }
    setUploading(true);
    setError("");
    try {
      const form = new FormData();
      form.append("file", file);
      form.append("alt", file.name);
      const res = await fetch("/api/admin/upload", { method: "POST", body: form });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Upload failed");
      onChange(data.url);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Upload failed");
    } finally {
      setUploading(false);
      if (inputRef.current) inputRef.current.value = "";
    }
  }

  return (
    <div>
      <span className={labelClass}>{label}</span>
      <p className="mt-1 text-[10px] text-[var(--kp-text)]/55">Up to 4 MB per upload; images are optimized to WebP under 250 KB.</p>
      <div className="mt-1.5 flex items-center gap-3">
        <button
          type="button"
          onClick={() => inputRef.current?.click()}
          disabled={uploading}
          className="inline-flex h-10 items-center gap-2 rounded-xl border border-[var(--kp-soft-pink)] bg-white px-3.5 text-xs font-medium hover:bg-[var(--kp-soft-pink)]/40 disabled:opacity-60"
        >
          {uploading ? (
            <LoaderCircle size={14} className="animate-spin" />
          ) : (
            <Upload size={14} />
          )}
          {uploading ? "Uploading…" : "Upload image"}
        </button>
        <input
          ref={inputRef}
          type="file"
          accept="image/jpeg,image/png,image/webp,image/gif,image/avif"
          className="hidden"
          onChange={(e) => {
            const f = e.target.files?.[0];
            if (f) void handleFile(f);
          }}
        />
        {value && (
          <span className="relative h-10 w-14 overflow-hidden rounded-lg border border-[var(--kp-soft-pink)] bg-[var(--kp-cream)]">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={value} alt="" className="h-full w-full object-cover" />
          </span>
        )}
      </div>
      <input
        className={`${inputClass} mt-2`}
        type="text"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder="/uploads/… or https://…"
      />
      {error && <p className="mt-1 text-[11px] text-red-600">{error}</p>}
    </div>
  );
}

// ---------- Generic CRUD manager ----------

export type FieldType =
  | "text"
  | "textarea"
  | "number"
  | "select"
  | "checkbox"
  | "color"
  | "image"
  | "date"
  | "password";

export interface FieldDef {
  key: string;
  label: string;
  type?: FieldType;
  options?: { value: string; label: string }[];
  required?: boolean;
  placeholder?: string;
  help?: string;
  span?: 1 | 2 | 3;
  hideInTable?: boolean;
  transform?: (v: unknown) => unknown;
}

export interface ColumnDef {
  key: string;
  label: string;
  render?: (item: Record<string, unknown>) => ReactNode;
}

function slugify(text: string) {
  return text
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

function toFormValue(v: unknown, type: FieldType = "text"): unknown {
  if (v === null || v === undefined) return type === "checkbox" ? false : "";
  if (type === "checkbox") return Boolean(v);
  if (type === "number") return typeof v === "number" ? v : Number(v) || 0;
  if (type === "date" && typeof v === "string") return v.slice(0, 10);
  if (typeof v === "object") return JSON.stringify(v);
  return String(v);
}

function fromFormValue(v: unknown, type: FieldType = "text"): unknown {
  if (type === "checkbox") return Boolean(v);
  if (type === "number") return v === "" ? null : Number(v);
  if (type === "date") return v ? new Date(String(v)).toISOString() : null;
  if (v === "") return null;
  return v;
}

export function CrudManager({
  resource,
  eyebrow,
  title,
  description,
  fields,
  columns,
  searchPlaceholder,
  emptyTitle,
  emptyHint,
  newLabel = "Add new",
  pageSize = 20,
  mapPayload,
  mapItem,
}: {
  resource: string;
  eyebrow: string;
  title: string;
  description?: string;
  fields: FieldDef[];
  columns: ColumnDef[];
  searchPlaceholder?: string;
  emptyTitle: string;
  emptyHint?: string;
  newLabel?: string;
  pageSize?: number;
  mapPayload?: (form: Record<string, unknown>) => Record<string, unknown>;
  mapItem?: (item: Record<string, unknown>) => Record<string, unknown>;
}) {
  const [editing, setEditing] = useState(false);
  const [form, setForm] = useState<Record<string, unknown>>({});
  const [editingId, setEditingId] = useState<string | null>(null);
  const [query, setQuery] = useState("");
  const [page, setPage] = useState(1);
  const [notice, setNotice] = useState("");
  const [error, setError] = useState("");
  const [confirmDelete, setConfirmDelete] = useState<Record<string, unknown> | null>(null);

  const { data, isLoading, isError, error: queryError, refetch } =
    useAdminResource<Record<string, unknown>>(resource, {
      q: query || undefined,
      page,
      pageSize,
    });
  const mutation = useResourceMutation(resource);

  const items = (data?.items ?? []).map((it) =>
    mapItem ? mapItem(it) : it
  );

  const startCreate = useCallback(() => {
    const blank: Record<string, unknown> = {};
    for (const f of fields) blank[f.key] = f.type === "checkbox" ? false : "";
    setForm(blank);
    setEditingId(null);
    setEditing(true);
    setNotice("");
    setError("");
  }, [fields]);

  const startEdit = useCallback(
    (item: Record<string, unknown>) => {
      const next: Record<string, unknown> = {};
      for (const f of fields) {
        next[f.key] = toFormValue(item[f.key], f.type ?? "text");
      }
      setForm(next);
      setEditingId(String(item.id ?? ""));
      setEditing(true);
      setNotice("");
      setError("");
      window.scrollTo({ top: 0, behavior: "smooth" });
    },
    [fields]
  );

  async function save(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setNotice("");

    const payload: Record<string, unknown> = {};
    for (const f of fields) {
      let v = form[f.key];
      if (f.transform) v = f.transform(v);
      else v = fromFormValue(v, f.type ?? "text");
      if (f.required && (v === null || v === "")) {
        setError(`${f.label} is required.`);
        return;
      }
      payload[f.key] = v;
    }
    const finalPayload = mapPayload ? mapPayload(payload) : payload;
    if (editingId) finalPayload.id = editingId;

    try {
      await mutation.mutateAsync({
        method: editingId ? "PATCH" : "POST",
        id: editingId ?? undefined,
        body: finalPayload,
      });
      setEditing(false);
      setForm({});
      setEditingId(null);
      setNotice(editingId ? "Changes saved." : "Created successfully.");
      if (!editingId) setPage(1);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Save failed");
    }
  }

  async function remove(item: Record<string, unknown>) {
    try {
      await mutation.mutateAsync({
        method: "DELETE",
        id: String(item.id),
      });
      setConfirmDelete(null);
      setNotice("Deleted.");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Delete failed");
    }
  }

  const result = data as PagedResult<Record<string, unknown>> | undefined;

  return (
    <div className="mx-auto max-w-6xl pb-10">
      <AdminPageHeader
        eyebrow={eyebrow}
        title={title}
        description={description}
        actions={
          <button
            type="button"
            onClick={startCreate}
            className="inline-flex items-center gap-2 rounded-full bg-[var(--kp-accent)] px-5 py-3 text-xs font-semibold text-white"
          >
            <Plus size={16} /> {newLabel}
          </button>
        }
      />

      {editing && (
        <form
          onSubmit={save}
          className="admin-panel mb-8 space-y-5 p-5 sm:p-7"
        >
          <div className="flex items-start justify-between gap-4">
            <div>
              <p className="text-[10px] font-semibold uppercase tracking-[.18em] text-[var(--kp-accent)]">
                {editingId ? "Update details" : "New entry"}
              </p>
              <h2 className="mt-1 font-serif-display text-2xl font-semibold">
                {editingId ? "Edit" : "Create"} {title.replace(/s$/, "")}
              </h2>
            </div>
            <button
              type="button"
              onClick={() => {
                setEditing(false);
                setForm({});
                setEditingId(null);
              }}
              aria-label="Close form"
              className="rounded-full p-2 hover:bg-[var(--kp-soft-pink)]"
            >
              <X size={18} />
            </button>
          </div>

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {fields.map((f) => {
              const type = f.type ?? "text";
              const span =
                f.span === 3 ? "sm:col-span-2 lg:col-span-3" : f.span === 2 ? "sm:col-span-2" : "";
              if (type === "checkbox") {
                return (
                  <label
                    key={f.key}
                    className={`${span} flex items-center gap-2.5 self-end rounded-xl border border-[var(--kp-soft-pink)] p-3 text-xs font-medium`}
                  >
                    <input
                      type="checkbox"
                      checked={Boolean(form[f.key])}
                      onChange={(e) =>
                        setForm((v) => ({ ...v, [f.key]: e.target.checked }))
                      }
                      className="h-4 w-4 accent-[var(--kp-accent)]"
                    />
                    {f.label}
                  </label>
                );
              }
              if (type === "select") {
                return (
                  <label key={f.key} className={`${labelClass} ${span}`}>
                    {f.label}
                    <select
                      className={inputClass}
                      value={String(form[f.key] ?? "")}
                      onChange={(e) =>
                        setForm((v) => ({ ...v, [f.key]: e.target.value }))
                      }
                    >
                      <option value="">Select…</option>
                      {f.options?.map((o) => (
                        <option key={o.value} value={o.value}>
                          {o.label}
                        </option>
                      ))}
                    </select>
                  </label>
                );
              }
              if (type === "textarea") {
                return (
                  <label key={f.key} className={`${labelClass} ${span}`}>
                    {f.label}
                    <textarea
                      className={inputClass}
                      rows={4}
                      required={f.required}
                      placeholder={f.placeholder}
                      value={String(form[f.key] ?? "")}
                      onChange={(e) =>
                        setForm((v) => ({ ...v, [f.key]: e.target.value }))
                      }
                    />
                    {f.help && (
                      <span className="mt-1 block text-[10px] text-[var(--kp-text)]/55">
                        {f.help}
                      </span>
                    )}
                  </label>
                );
              }
              if (type === "image") {
                return (
                  <div key={f.key} className={span}>
                    <ImageUploadField
                      label={f.label}
                      value={String(form[f.key] ?? "")}
                      onChange={(url) =>
                        setForm((v) => ({ ...v, [f.key]: url }))
                      }
                    />
                  </div>
                );
              }
              return (
                <label key={f.key} className={`${labelClass} ${span}`}>
                  {f.label}
                  <input
                    className={inputClass}
                    type={type === "number" ? "number" : type === "date" ? "date" : type === "color" ? "color" : type === "password" ? "password" : "text"}
                    required={f.required}
                    min={type === "number" ? 0 : undefined}
                    step={type === "number" ? "any" : undefined}
                    placeholder={f.placeholder}
                    value={String(form[f.key] ?? "")}
                    onChange={(e) => {
                      const value =
                        type === "number" ? e.target.value : e.target.value;
                      // auto-slug companion
                      setForm((v) => {
                        const next = { ...v, [f.key]: value };
                        if (f.key === "title" || f.key === "name") {
                          const hasSlugField = fields.some((x) => x.key === "slug");
                          const slugFieldEmpty =
                            !editingId && String(v.slug ?? "") === "";
                          if (hasSlugField && slugFieldEmpty) {
                            next.slug = slugify(value);
                          }
                        }
                        return next;
                      });
                    }}
                  />
                  {f.help && (
                    <span className="mt-1 block text-[10px] text-[var(--kp-text)]/55">
                      {f.help}
                    </span>
                  )}
                </label>
              );
            })}
          </div>

          {error && (
            <p role="alert" className="text-xs text-red-700">
              {error}
            </p>
          )}
          <div className="flex justify-end">
            <button
              type="submit"
              disabled={mutation.isPending}
              className="inline-flex min-h-11 items-center gap-2 rounded-full bg-[var(--kp-accent)] px-6 text-xs font-semibold text-white disabled:opacity-60"
            >
              {mutation.isPending && <LoaderCircle size={15} className="animate-spin" />}
              {mutation.isPending ? "Saving…" : editingId ? "Save changes" : "Create"}
            </button>
          </div>
        </form>
      )}

      {notice && (
        <p role="status" className="mb-4 text-xs text-green-800">
          {notice}
        </p>
      )}

      <Panel className="overflow-hidden">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--kp-soft-pink)] p-4">
          <SearchInput
            value={query}
            onChange={(v) => {
              setQuery(v);
              setPage(1);
            }}
            placeholder={searchPlaceholder ?? "Search…"}
          />
          <span className="text-xs text-[var(--kp-text)]/60">
            {result?.total ?? 0} {title.toLowerCase()}
          </span>
        </div>

        {isLoading ? (
          <TableSkeleton />
        ) : isError ? (
          <ErrorState
            message={queryError?.message || "Could not load data."}
            onRetry={() => refetch()}
          />
        ) : items.length === 0 ? (
          <EmptyState title={emptyTitle} hint={emptyHint} action={
            <button
              type="button"
              onClick={startCreate}
              className="mt-2 text-xs font-medium text-[var(--kp-accent)] underline"
            >
              {newLabel} →
            </button>
          } />
        ) : (
          <>
            <div className="overflow-x-auto">
              <table className="w-full min-w-[640px] text-left text-sm">
                <thead>
                  <tr className="border-b border-[var(--kp-soft-pink)] text-[11px] uppercase tracking-wider text-[var(--kp-text)]/55">
                    {columns.map((c) => (
                      <th key={c.key} className="px-5 py-3 font-medium">
                        {c.label}
                      </th>
                    ))}
                    <th className="px-5 py-3 text-right font-medium">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--kp-soft-pink)]/70">
                  {items.map((item) => (
                    <tr key={String(item.id)} className="hover:bg-[var(--kp-cream)]/50">
                      {columns.map((c) => (
                        <td key={c.key} className="px-5 py-3.5 align-middle">
                          {c.render
                            ? c.render(item)
                            : String(item[c.key] ?? "—")}
                        </td>
                      ))}
                      <td className="px-5 py-3.5 text-right">
                        <div className="inline-flex gap-1.5">
                          <button
                            type="button"
                            onClick={() => startEdit(item)}
                            className="inline-flex items-center gap-1 rounded-full border border-[var(--kp-soft-pink)] px-3 py-1.5 text-[11px] font-medium hover:bg-[var(--kp-soft-pink)]/50"
                          >
                            <Pencil size={12} /> Edit
                          </button>
                          <button
                            type="button"
                            onClick={() => setConfirmDelete(item)}
                            aria-label="Delete"
                            className="inline-flex items-center gap-1 rounded-full border border-red-200 px-3 py-1.5 text-[11px] font-medium text-red-700 hover:bg-red-50"
                          >
                            <Trash2 size={12} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <Pagination
              page={page}
              pageSize={pageSize}
              total={result?.total ?? 0}
              onPage={setPage}
            />
          </>
        )}
      </Panel>

      <ConfirmDialog
        open={Boolean(confirmDelete)}
        title="Delete this item?"
        body="This action cannot be undone. Related storefront content will stop showing it."
        busy={mutation.isPending}
        onCancel={() => setConfirmDelete(null)}
        onConfirm={() => confirmDelete && remove(confirmDelete)}
      />
    </div>
  );
}

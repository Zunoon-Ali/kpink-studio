"use client";

import { useCallback, useEffect, useState, type FormEvent } from "react";
import { KeyRound, LoaderCircle, Pencil, Plus, ShieldCheck, UserRoundPlus, UsersRound, UserX } from "lucide-react";
import { AdminPageHeader, Badge, EmptyState, ErrorState, inputClass, labelClass, Panel, TableSkeleton } from "@/components/admin/ui";

type AccountRole = "ADMIN" | "CONTENT_MANAGER" | "ORDER_MANAGER" | "CUSTOMER_SUPPORT" | "SUPER_ADMIN";
type UserRow = { id: string; name: string; email: string; phoneNumber: string | null; role: AccountRole; isActive: boolean; createdAt: string };
type AccountForm = { name: string; email: string; phoneNumber: string; role: Exclude<AccountRole, "SUPER_ADMIN">; password: string };
const blank: AccountForm = { name: "", email: "", phoneNumber: "", role: "ADMIN", password: "" };
const roleNames: Record<AccountRole, string> = { SUPER_ADMIN: "Super admin", ADMIN: "Admin", CONTENT_MANAGER: "Content manager", ORDER_MANAGER: "Orders manager", CUSTOMER_SUPPORT: "Customer support" };

export default function AdminUsersPage() {
  const [users, setUsers] = useState<UserRow[]>([]);
  const [currentUserId, setCurrentUserId] = useState("");
  const [form, setForm] = useState<AccountForm>(blank);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editing, setEditing] = useState(false);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const response = await fetch("/api/admin/users", { cache: "no-store" });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Could not load team accounts.");
      setUsers(data.users);
      setCurrentUserId(data.currentUserId);
      setError("");
    } catch (cause) { setError(cause instanceof Error ? cause.message : "Could not load team accounts."); }
    finally { setLoading(false); }
  }, []);

  useEffect(() => { const timer = window.setTimeout(() => { void load(); }, 0); return () => window.clearTimeout(timer); }, [load]);

  function startEdit(user: UserRow) {
    if (user.role === "SUPER_ADMIN") return;
    setEditingId(user.id);
    setForm({ name: user.name, email: user.email, phoneNumber: user.phoneNumber ?? "", role: user.role, password: "" });
    setEditing(true);
    setNotice("");
  }

  async function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSaving(true);
    setError("");
    try {
      const payload = editingId
        ? { id: editingId, name: form.name, phoneNumber: form.phoneNumber, role: form.role, ...(form.password ? { password: form.password } : {}) }
        : form;
      const response = await fetch("/api/admin/users", { method: editingId ? "PATCH" : "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(payload) });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Could not save account.");
      setEditing(false);
      setEditingId(null);
      setForm(blank);
      setNotice(editingId ? "Team account updated." : "Account created. Share the sign-in details securely; email verification is required at login.");
      await load();
    } catch (cause) { setError(cause instanceof Error ? cause.message : "Could not save account."); }
    finally { setSaving(false); }
  }

  async function toggleActive(user: UserRow) {
    const active = !user.isActive;
    if (!active && !window.confirm(`Deactivate ${user.name}? They will immediately lose admin access. You can reactivate the account later.`)) return;
    setError("");
    try {
      const response = await fetch("/api/admin/users", { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ id: user.id, isActive: active }) });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Could not update account.");
      setNotice(active ? `${user.name}'s account is active.` : `${user.name}'s account has been deactivated.`);
      await load();
    } catch (cause) { setError(cause instanceof Error ? cause.message : "Could not update account."); }
  }

  return <div className="mx-auto max-w-6xl pb-10">
    <AdminPageHeader eyebrow="Studio access" title="Team & access" description="Create individual sign-ins for your team. Accounts use email verification at login, and passwords are stored as secure hashes." actions={<button type="button" onClick={() => { setEditingId(null); setForm(blank); setEditing(true); setNotice(""); }} className="inline-flex min-h-11 items-center gap-2 rounded-full bg-[var(--kp-accent)] px-5 py-3 text-xs font-semibold text-white"><UserRoundPlus size={16}/> Add team member</button>} />
    {notice && <p role="status" className="mb-4 rounded-xl border border-emerald-200 bg-emerald-50 p-3 text-sm text-emerald-900">{notice}</p>}
    {error && <p role="alert" className="mb-4 rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-800">{error}</p>}
    {editing && <form onSubmit={save} className="admin-panel mb-6 grid gap-4 p-5 sm:grid-cols-2">
      <div className="flex items-center justify-between sm:col-span-2"><div><p className="text-[10px] font-semibold uppercase tracking-[.18em] text-[var(--kp-accent)]">{editingId ? "Manage access" : "New studio account"}</p><h2 className="mt-1 font-serif-display text-xl font-semibold">{editingId ? "Edit team member" : "Add team member"}</h2></div><button type="button" onClick={() => { setEditing(false); setEditingId(null); }} className="rounded-full border p-2" aria-label="Close form"><UserX size={16}/></button></div>
      <label className={labelClass}>Full name<input required minLength={2} maxLength={100} autoComplete="name" className={inputClass} value={form.name} onChange={(event) => setForm({ ...form, name: event.target.value })}/></label>
      <label className={labelClass}>Email address<input required type="email" maxLength={254} autoComplete="email" disabled={Boolean(editingId)} className={`${inputClass} disabled:opacity-60`} value={form.email} onChange={(event) => setForm({ ...form, email: event.target.value })}/></label>
      <label className={labelClass}>Phone number <span className="font-normal opacity-60">(optional)</span><input type="tel" maxLength={32} autoComplete="tel" className={inputClass} value={form.phoneNumber} onChange={(event) => setForm({ ...form, phoneNumber: event.target.value })}/></label>
      <label className={labelClass}>Access role<select className={inputClass} value={form.role} onChange={(event) => setForm({ ...form, role: event.target.value as AccountForm["role"] })}><option value="ADMIN">Admin — full panel access</option><option value="CONTENT_MANAGER">Content manager</option><option value="ORDER_MANAGER">Orders manager</option><option value="CUSTOMER_SUPPORT">Customer support</option></select></label>
      <label className={`${labelClass} sm:col-span-2`}>{editingId ? "Set a new password (leave blank to keep current)" : "Temporary password (at least 12 characters)"}<span className="relative block"><KeyRound size={15} className="absolute left-3 top-4 text-[var(--kp-accent)]"/><input required={!editingId} type="password" minLength={12} maxLength={128} autoComplete="new-password" className={`${inputClass} pl-9`} value={form.password} onChange={(event) => setForm({ ...form, password: event.target.value })}/></span></label>
      <p className="text-xs leading-5 text-[var(--kp-text)]/65 sm:col-span-2">On first sign-in, the team member must verify a code sent to their email. Make sure SMTP email delivery is working before creating accounts.</p>
      <div className="flex justify-end gap-2 sm:col-span-2"><button type="button" onClick={() => { setEditing(false); setEditingId(null); }} className="rounded-full border border-[var(--kp-soft-pink)] px-5 py-2.5 text-sm">Cancel</button><button disabled={saving} className="inline-flex items-center gap-2 rounded-full bg-[var(--kp-accent)] px-6 py-2.5 text-sm font-semibold text-white disabled:opacity-60">{saving ? <LoaderCircle size={15} className="animate-spin"/> : <Plus size={15}/>} {saving ? "Saving…" : editingId ? "Save changes" : "Create account"}</button></div>
    </form>}
    <Panel className="overflow-hidden">
      {loading ? <TableSkeleton/> : error && !users.length ? <ErrorState message={error} onRetry={load}/> : users.length === 0 ? <EmptyState title="No team accounts yet" hint="Add an individual admin or staff account to share panel access securely."/> : <div className="divide-y divide-[var(--kp-soft-pink)]">{users.map((user) => <article key={user.id} className="flex flex-col gap-4 p-5 sm:flex-row sm:items-center sm:justify-between"><div className="flex min-w-0 items-start gap-3"><span className="mt-0.5 grid h-10 w-10 shrink-0 place-items-center rounded-full bg-[var(--kp-soft-pink)]/60 text-[var(--kp-accent)]"><UsersRound size={18}/></span><div className="min-w-0"><div className="flex flex-wrap items-center gap-2"><h3 className="font-semibold">{user.name}</h3>{user.id === currentUserId && <Badge tone="pink">You</Badge>}{user.isActive ? <Badge tone="green">Active</Badge> : <Badge>Inactive</Badge>}</div><p className="mt-1 break-all text-sm text-[var(--kp-text)]/70">{user.email}</p><p className="mt-1 text-xs text-[var(--kp-text)]/60">{user.phoneNumber || "No phone number"} · {roleNames[user.role]}</p></div></div><div className="flex shrink-0 flex-wrap gap-2">{user.role !== "SUPER_ADMIN" && <><button type="button" onClick={() => startEdit(user)} className="inline-flex items-center gap-1.5 rounded-full border border-[var(--kp-soft-pink)] px-4 py-2 text-xs font-semibold hover:bg-[var(--kp-soft-pink)]/40"><Pencil size={13}/> Edit</button>{user.id !== currentUserId && <button type="button" onClick={() => void toggleActive(user)} className={`rounded-full border px-4 py-2 text-xs font-semibold ${user.isActive ? "border-red-200 text-red-700 hover:bg-red-50" : "border-emerald-200 text-emerald-800 hover:bg-emerald-50"}`}>{user.isActive ? "Deactivate" : "Activate"}</button>}</>}</div></article>)}</div>}
    </Panel>
    <div className="mt-4 flex items-start gap-2 rounded-xl border border-[var(--kp-soft-pink)] bg-[var(--kp-cream)] p-4 text-xs leading-5 text-[var(--kp-text)]/70"><ShieldCheck size={16} className="mt-0.5 shrink-0 text-[var(--kp-accent)]"/><p>Admin accounts can manage team access. Super admin accounts are protected and cannot be edited here. Deactivated accounts can be restored; their existing sessions stop working.</p></div>
  </div>;
}

"use client";

import { useCallback, useEffect, useState } from "react";
import { Check, LoaderCircle, Plus, Trash2 } from "lucide-react";
import { AdminPageHeader, Badge, ConfirmDialog, ErrorState, ImageUploadField, inputClass, labelClass, Panel, TableSkeleton } from "@/components/admin/ui";

interface Chapter { num: string; title: string; desc: string }
interface Section {
  id: string; pageKey: string; sectionKey: string; title: string | null; subtitle: string | null;
  body: string | null; ctaLabel: string | null; ctaHref: string | null; imageUrl: string | null;
  config: Record<string, unknown> | null; sortOrder: number; isEnabled: boolean;
}

const SECTION_DEFS: Array<{ key: string; pageKey?: string; name: string; desc: string }> = [
  { key: "hero", name: "Hero banner", desc: "Headline, buttons and floating images at the top of the homepage." },
  { key: "story-chapters", name: "Our story chapters", desc: "The pinned scroll story — numbered chapters." },
  { key: "maker", name: "Meet the maker", desc: "Studio story section with polaroid images." },
  { key: "marquee", name: "Marquee strip", desc: "Scrolling words under the hero." },
  { key: "instagram", name: "Instagram strip", desc: "Social tile images and handle." },
  { key: "announcement", name: "Announcement bar", desc: "Scrolling ticker at the very top of every page." },
  { key: "collections", name: "Featured collections heading", desc: "Heading and link shown above featured database collections." },
  { key: "gift-finder", name: "Gift finder heading", desc: "Heading above category-based product filtering." },
  { key: "discover", name: "Product section heading", desc: "Heading and shop link above published products." },
  { key: "process", name: "Process heading", desc: "Heading above editable process steps." },
  { key: "stories", name: "Stories heading", desc: "Heading and link above published blog posts." },
  { key: "testimonials", name: "Testimonials heading", desc: "Heading above published testimonials." },
  { key: "faq-intro", pageKey: "faq", name: "FAQ page heading", desc: "Title shown on the FAQ page." },
  { key: "upcoming-intro", pageKey: "upcoming", name: "New arrivals page heading", desc: "Title shown above published new arrivals." },
];

const str = (v: unknown, fallback = "") => (typeof v === "string" ? v : fallback);
const strArr = (v: unknown): string[] => (Array.isArray(v) ? v.map(String) : []);

export default function AdminContentPage() {
  const [sections, setSections] = useState<Section[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [savingKey, setSavingKey] = useState<string | null>(null);
  const [savedKey, setSavedKey] = useState<string | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<Section | null>(null);
  const [customId, setCustomId] = useState<string | null>(null);
  const [customKey, setCustomKey] = useState("");
  const [customTitle, setCustomTitle] = useState("");
  const [customBody, setCustomBody] = useState("");
  const [customImage, setCustomImage] = useState("");
  const [customCtaLabel, setCustomCtaLabel] = useState("");
  const [customCtaHref, setCustomCtaHref] = useState("");

  const load = useCallback(async () => {
    setLoading(true); setError("");
    try {
      const res = await fetch("/api/admin/page-sections?all=1");
      const d = await res.json();
      if (!res.ok) throw new Error(d.error || "Load failed");
      setSections(d.items ?? []);
    } catch (e) { setError(e instanceof Error ? e.message : "Load failed"); }
    finally { setLoading(false); }
  }, []);

  useEffect(() => { queueMicrotask(() => { void load(); }); }, [load]);

  const find = (key: string, pageKey = "home") => sections.find((s) => s.pageKey === pageKey && s.sectionKey === key);

  async function save(sectionKey: string, payload: Record<string, unknown>, pageKey = "home") {
    setSavingKey(sectionKey); setSavedKey(null); setError("");
    try {
      const existing = find(sectionKey, pageKey);
      const body = existing
        ? { ...payload, id: existing.id }
        : { pageKey, sectionKey, ...payload };
      const res = await fetch("/api/admin/page-sections", {
        method: existing ? "PATCH" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
      const d = await res.json();
      if (!res.ok) throw new Error(d.error || "Save failed");
      setSavedKey(sectionKey);
      await load();
    } catch (e) { setError(e instanceof Error ? e.message : "Save failed"); }
    finally { setSavingKey(null); }
  }

  async function removeSection() {
    if (!deleteTarget) return;
    const res = await fetch(`/api/admin/page-sections?id=${encodeURIComponent(deleteTarget.id)}`, { method: "DELETE" });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) { setError(data.error || "Could not delete section"); return; }
    setDeleteTarget(null);
    await load();
  }

  async function addCustomSection(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const sectionKey = customKey.toLowerCase().trim().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
    if (!sectionKey || !customTitle.trim()) return;
    setError("");
    const res = await fetch("/api/admin/page-sections", {
      method: customId ? "PATCH" : "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ...(customId ? { id: customId } : { pageKey: "home" }), sectionKey, title: customTitle, body: customBody, imageUrl: customImage || null, ctaLabel: customCtaLabel || null, ctaHref: customCtaHref || null, sortOrder: 100, isEnabled: true }),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) { setError(data.error || "Could not add section"); return; }
    setCustomId(null); setCustomKey(""); setCustomTitle(""); setCustomBody(""); setCustomImage(""); setCustomCtaLabel(""); setCustomCtaHref("");
    await load();
  }

  if (loading) return <div className="mx-auto max-w-5xl"><TableSkeleton rows={6} /></div>;
  if (error && sections.length === 0) return <div className="mx-auto max-w-5xl"><ErrorState message={error} onRetry={load} /></div>;

  return (
    <div className="mx-auto max-w-5xl pb-12">
      <AdminPageHeader eyebrow="Website CMS" title="Homepage content" description="Every word and image on the storefront homepage — all editable here, no code changes needed." />
      {error && <p role="alert" className="mb-4 text-xs text-red-700">{error}</p>}
      <div className="space-y-6">
        {SECTION_DEFS.map((def) => {
          const pageKey = def.pageKey ?? "home";
          const s = find(def.key, pageKey);
          const cfg = (s?.config ?? {}) as Record<string, unknown>;
          return (
            <Panel key={def.key} className="p-5 sm:p-7">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h2 className="font-serif-display text-xl font-semibold">{def.name}</h2>
                  <p className="mt-1 text-xs text-[var(--kp-text)]/60">{def.desc}</p>
                </div>
                <div className="flex items-center gap-2">
                  {s && <Badge tone={s.isEnabled ? "green" : "neutral"}>{s.isEnabled ? "Live" : "Hidden"}</Badge>}
                  <button
                    type="button"
                    onClick={async () => {
                      if (!s) return;
                      await fetch("/api/admin/page-sections", { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ id: s.id, isEnabled: !s.isEnabled }) });
                      await load();
                    }}
                    className="rounded-full border border-[var(--kp-soft-pink)] px-3.5 py-1.5 text-[11px] font-medium hover:bg-[var(--kp-soft-pink)]/50"
                  >
                    {s?.isEnabled ? "Hide section" : "Show section"}
                  </button>
                  {s && <button type="button" onClick={() => setDeleteTarget(s)} className="rounded-full border border-red-200 px-3.5 py-1.5 text-[11px] text-red-700 hover:bg-red-50">Delete</button>}
                </div>
              </div>

              {def.key === "hero" && <HeroEditor section={s} cfg={cfg} onSave={(config, extra) => save("hero", { config, ...extra })} saving={savingKey === "hero"} saved={savedKey === "hero"} />}
              {def.key === "story-chapters" && <ChaptersEditor cfg={cfg} onSave={(config) => save("story-chapters", { config })} saving={savingKey === "story-chapters"} saved={savedKey === "story-chapters"} />}
              {def.key === "maker" && <MakerEditor cfg={cfg} onSave={(config) => save("maker", { config })} saving={savingKey === "maker"} saved={savedKey === "maker"} />}
              {def.key === "marquee" && <MarqueeEditor cfg={cfg} onSave={(config) => save("marquee", { config })} saving={savingKey === "marquee"} saved={savedKey === "marquee"} />}
              {def.key === "instagram" && <InstagramEditor cfg={cfg} onSave={(config) => save("instagram", { config })} saving={savingKey === "instagram"} saved={savedKey === "instagram"} />}
              {def.key === "announcement" && <MarqueeEditor cfg={cfg} onSave={(config) => save("announcement", { config })} saving={savingKey === "announcement"} saved={savedKey === "announcement"} />}
              {["collections", "gift-finder", "discover", "process", "stories", "testimonials", "faq-intro", "upcoming-intro"].includes(def.key) && <CopyEditor cfg={cfg} onSave={(config) => save(def.key, { config, isEnabled: true }, pageKey)} saving={savingKey === def.key} saved={savedKey === def.key} />}
            </Panel>
          );
        })}
      </div>
      <Panel className="mt-8 p-5 sm:p-7">
        <h2 className="font-serif-display text-xl font-semibold">Custom homepage sections</h2>
        <p className="mt-1 text-xs text-[var(--kp-text)]/60">Add a reusable text, image and button section. It will appear after the standard homepage sections.</p>
        <div className="mt-4 divide-y divide-[var(--kp-soft-pink)]">
          {sections.filter((item) => item.pageKey === "home" && !SECTION_DEFS.some((def) => (def.pageKey ?? "home") === item.pageKey && def.key === item.sectionKey)).map((item) => <div key={item.id} className="flex items-center gap-3 py-3">
            <div className="min-w-0 flex-1"><p className="truncate text-sm font-medium">{item.title || item.sectionKey}</p><p className="text-[10px] text-[var(--kp-text)]/55">{item.sectionKey}</p></div>
            <button type="button" onClick={() => { setCustomId(item.id); setCustomKey(item.sectionKey); setCustomTitle(item.title ?? ""); setCustomBody(item.body ?? ""); setCustomImage(item.imageUrl ?? ""); setCustomCtaLabel(item.ctaLabel ?? ""); setCustomCtaHref(item.ctaHref ?? ""); }} className="rounded-full border border-[var(--kp-soft-pink)] px-3 py-1.5 text-[11px]">Edit</button>
            <button type="button" onClick={() => setDeleteTarget(item)} className="rounded-full border border-red-200 px-3 py-1.5 text-[11px] text-red-700">Delete</button>
          </div>)}
        </div>
        <form onSubmit={addCustomSection} className="mt-4 grid gap-4 sm:grid-cols-2">
          <label className={labelClass}>Section key<input className={inputClass} value={customKey} onChange={(e) => setCustomKey(e.target.value)} placeholder="studio-note" required /></label>
          <label className={labelClass}>Heading<input className={inputClass} value={customTitle} onChange={(e) => setCustomTitle(e.target.value)} required /></label>
          <label className={`${labelClass} sm:col-span-2`}>Body<textarea className={inputClass} rows={3} value={customBody} onChange={(e) => setCustomBody(e.target.value)} /></label>
          <div className="sm:col-span-2"><ImageUploadField label="Section image" value={customImage} onChange={setCustomImage} /></div>
          <label className={labelClass}>Button label<input className={inputClass} value={customCtaLabel} onChange={(e) => setCustomCtaLabel(e.target.value)} /></label>
          <label className={labelClass}>Button link<input className={inputClass} value={customCtaHref} onChange={(e) => setCustomCtaHref(e.target.value)} /></label>
          <div className="sm:col-span-2 flex justify-end gap-2">{customId && <button type="button" onClick={() => { setCustomId(null); setCustomKey(""); setCustomTitle(""); setCustomBody(""); setCustomImage(""); setCustomCtaLabel(""); setCustomCtaHref(""); }} className="rounded-full border border-[var(--kp-soft-pink)] px-5 py-2.5 text-xs">Cancel</button>}<button className="rounded-full bg-[var(--kp-accent)] px-5 py-2.5 text-xs font-semibold text-white">{customId ? "Save section" : "Add section"}</button></div>
        </form>
      </Panel>
      {error && <p role="alert" className="mt-4 text-xs text-red-700">{error}</p>}
      <ConfirmDialog open={Boolean(deleteTarget)} title="Delete this section?" body="Its homepage content will be removed from the database." onCancel={() => setDeleteTarget(null)} onConfirm={() => void removeSection()} />
    </div>
  );
}

function SaveBar({ saving, saved, onClick, disabled }: { saving: boolean; saved: boolean; onClick: () => void; disabled?: boolean }) {
  return (
    <div className="mt-5 flex items-center justify-end gap-3">
      {saved && <span className="inline-flex items-center gap-1 text-xs text-green-700"><Check size={14} />Saved</span>}
      <button type="button" onClick={onClick} disabled={saving || disabled} className="inline-flex min-h-10 items-center gap-2 rounded-full bg-[var(--kp-accent)] px-5 text-xs font-semibold text-white disabled:opacity-60">
        {saving ? <LoaderCircle size={14} className="animate-spin" /> : <Check size={14} />} {saving ? "Saving…" : "Save section"}
      </button>
    </div>
  );
}

function CopyEditor({ cfg, onSave, saving, saved }: { cfg: Record<string, unknown>; onSave: (config: Record<string, unknown>) => void; saving: boolean; saved: boolean }) {
  const [f, setF] = useState({ eyebrow: str(cfg.eyebrow), title: str(cfg.title), subtitle: str(cfg.subtitle), ctaLabel: str(cfg.ctaLabel), ctaHref: str(cfg.ctaHref), allLabel: str(cfg.allLabel) });
  return <div className="mt-5 grid gap-4 sm:grid-cols-2">
    <label className={labelClass}>Eyebrow<input className={inputClass} value={f.eyebrow} onChange={(e) => setF({ ...f, eyebrow: e.target.value })} /></label>
    <label className={labelClass}>Heading<input className={inputClass} value={f.title} onChange={(e) => setF({ ...f, title: e.target.value })} /></label>
    <label className={`${labelClass} sm:col-span-2`}>Subheading<textarea className={inputClass} rows={2} value={f.subtitle} onChange={(e) => setF({ ...f, subtitle: e.target.value })} /></label>
    <label className={labelClass}>Button label<input className={inputClass} value={f.ctaLabel} onChange={(e) => setF({ ...f, ctaLabel: e.target.value })} /></label>
    <label className={labelClass}>Button link<input className={inputClass} value={f.ctaHref} onChange={(e) => setF({ ...f, ctaHref: e.target.value })} /></label>
    <label className={labelClass}>All categories label<input className={inputClass} value={f.allLabel} onChange={(e) => setF({ ...f, allLabel: e.target.value })} /></label>
    <div className="sm:col-span-2"><SaveBar saving={saving} saved={saved} onClick={() => onSave(f)} /></div>
  </div>;
}

function HeroEditor({ section, cfg, onSave, saving, saved }: { section: Section | undefined; cfg: Record<string, unknown>; onSave: (config: Record<string, unknown>, extra: Record<string, unknown>) => void; saving: boolean; saved: boolean }) {
  const [f, setF] = useState({
    eyebrow: str(cfg.eyebrow, "Handmade in Karachi ✳ Made to Stay"),
    titleA: str(cfg.titleA, "Made with love,"),
    titleB: str(cfg.titleB, "gifted with meaning."),
    subtitle: str(cfg.subtitle, "Handmade flowers & thoughtful gifts from Karachi. Each petal placed. Each ribbon tied. Each parcel packed just for you."),
    ctaPrimaryLabel: str(cfg.ctaPrimaryLabel, "Find their something"),
    ctaPrimaryHref: str(cfg.ctaPrimaryHref, "#find-your-feeling"),
    ctaSecondaryLabel: str(cfg.ctaSecondaryLabel, "Explore collections"),
    ctaSecondaryHref: str(cfg.ctaSecondaryHref, "/collections"),
    scrollLabel: str(cfg.scrollLabel, "Scroll to find a gift"),
    img1: strArr(cfg.images)[0] ?? "", img2: strArr(cfg.images)[1] ?? "",
    img3: strArr(cfg.images)[2] ?? "", img4: strArr(cfg.images)[3] ?? "",
  });
  useEffect(() => { /* hydrate once */ }, []);
  const images = [f.img1, f.img2, f.img3, f.img4].filter(Boolean);
  return (
    <div className="mt-5 grid gap-4 sm:grid-cols-2">
      <label className={`${labelClass} sm:col-span-2`}>Eyebrow text<input className={inputClass} value={f.eyebrow} onChange={(e) => setF({ ...f, eyebrow: e.target.value })} /></label>
      <label className={labelClass}>Headline line 1<input className={inputClass} value={f.titleA} onChange={(e) => setF({ ...f, titleA: e.target.value })} /></label>
      <label className={labelClass}>Headline line 2 (italic accent)<input className={inputClass} value={f.titleB} onChange={(e) => setF({ ...f, titleB: e.target.value })} /></label>
      <label className={`${labelClass} sm:col-span-2`}>Subheading<textarea className={inputClass} rows={2} value={f.subtitle} onChange={(e) => setF({ ...f, subtitle: e.target.value })} /></label>
      <label className={labelClass}>Primary button label<input className={inputClass} value={f.ctaPrimaryLabel} onChange={(e) => setF({ ...f, ctaPrimaryLabel: e.target.value })} /></label>
      <label className={labelClass}>Primary button link<input className={inputClass} value={f.ctaPrimaryHref} onChange={(e) => setF({ ...f, ctaPrimaryHref: e.target.value })} /></label>
      <label className={labelClass}>Secondary button label<input className={inputClass} value={f.ctaSecondaryLabel} onChange={(e) => setF({ ...f, ctaSecondaryLabel: e.target.value })} /></label>
      <label className={labelClass}>Secondary button link<input className={inputClass} value={f.ctaSecondaryHref} onChange={(e) => setF({ ...f, ctaSecondaryHref: e.target.value })} /></label>
      <label className={`${labelClass} sm:col-span-2`}>Scroll hint<input className={inputClass} value={f.scrollLabel} onChange={(e) => setF({ ...f, scrollLabel: e.target.value })} /></label>
      <div className="sm:col-span-2 grid gap-4 sm:grid-cols-2">
        {(["img1", "img2", "img3", "img4"] as const).map((k, i) => (
          <ImageUploadField key={k} label={`Floating image ${i + 1}`} value={f[k]} onChange={(url) => setF({ ...f, [k]: url })} />
        ))}
      </div>
      <SaveBar saving={saving} saved={saved} onClick={() => onSave({ eyebrow: f.eyebrow, titleA: f.titleA, titleB: f.titleB, subtitle: f.subtitle, ctaPrimaryLabel: f.ctaPrimaryLabel, ctaPrimaryHref: f.ctaPrimaryHref, ctaSecondaryLabel: f.ctaSecondaryLabel, ctaSecondaryHref: f.ctaSecondaryHref, scrollLabel: f.scrollLabel, images }, { title: f.titleA, subtitle: f.subtitle, ctaLabel: f.ctaPrimaryLabel, ctaHref: f.ctaPrimaryHref, isEnabled: section?.isEnabled ?? true })} />
    </div>
  );
}

function ChaptersEditor({ cfg, onSave, saving, saved }: { cfg: Record<string, unknown>; onSave: (config: Record<string, unknown>) => void; saving: boolean; saved: boolean }) {
  const initial: Chapter[] = Array.isArray(cfg.chapters) ? (cfg.chapters as Chapter[]).map((c) => ({ num: str(c.num), title: str(c.title), desc: str(c.desc) })) : [];
  const [chapters, setChapters] = useState<Chapter[]>(initial.length ? initial : [{ num: "01", title: "", desc: "" }]);
  useEffect(() => { /* hydrate once */ }, []);
  return (
    <div className="mt-5">
      <div className="space-y-3">
        {chapters.map((c, i) => (
          <div key={i} className="grid gap-3 rounded-xl border border-[var(--kp-soft-pink)] p-4 sm:grid-cols-[90px_1fr_2fr_auto]">
            <input className={inputClass} value={c.num} onChange={(e) => setChapters((v) => v.map((x, j) => j === i ? { ...x, num: e.target.value } : x))} placeholder="01" />
            <input className={inputClass} value={c.title} onChange={(e) => setChapters((v) => v.map((x, j) => j === i ? { ...x, title: e.target.value } : x))} placeholder="Chapter title" />
            <input className={inputClass} value={c.desc} onChange={(e) => setChapters((v) => v.map((x, j) => j === i ? { ...x, desc: e.target.value } : x))} placeholder="Short description" />
            <button type="button" onClick={() => setChapters((v) => v.filter((_, j) => j !== i))} className="self-center rounded-full p-2 text-red-600 hover:bg-red-50"><Trash2 size={15} /></button>
          </div>
        ))}
      </div>
      <button type="button" onClick={() => setChapters((v) => [...v, { num: String(v.length + 1).padStart(2, "0"), title: "", desc: "" }])} className="mt-3 inline-flex items-center gap-1.5 text-xs font-medium text-[var(--kp-accent)]"><Plus size={14} />Add chapter</button>
      <SaveBar saving={saving} saved={saved} onClick={() => onSave({ chapters: chapters.filter((c) => c.title.trim()) })} />
    </div>
  );
}

function MakerEditor({ cfg, onSave, saving, saved }: { cfg: Record<string, unknown>; onSave: (config: Record<string, unknown>) => void; saving: boolean; saved: boolean }) {
  const [f, setF] = useState({
    scriptNote: str(cfg.scriptNote, "A little note from our studio"),
    title: str(cfg.title, "Crafted slowly, gifted deeply."),
    body: str(cfg.body, "KPink Studio began at a small desk in Karachi with a handful of pastel pipe cleaners, satin ribbons, and a simple wish: to make gifts that never wilt and always feel personal."),
    signature: str(cfg.signature, "— With love, KPink"),
    ctaLabel: str(cfg.ctaLabel, "Get to know our story"),
    ctaHref: str(cfg.ctaHref, "/about"),
    img1: strArr(cfg.images)[0] ?? "", img2: strArr(cfg.images)[1] ?? "", img3: strArr(cfg.images)[2] ?? "",
  });
  useEffect(() => { /* hydrate once */ }, []);
  return (
    <div className="mt-5 grid gap-4 sm:grid-cols-2">
      <label className={labelClass}>Script note<input className={inputClass} value={f.scriptNote} onChange={(e) => setF({ ...f, scriptNote: e.target.value })} /></label>
      <label className={labelClass}>Title<input className={inputClass} value={f.title} onChange={(e) => setF({ ...f, title: e.target.value })} /></label>
      <label className={`${labelClass} sm:col-span-2`}>Story text<textarea className={inputClass} rows={4} value={f.body} onChange={(e) => setF({ ...f, body: e.target.value })} /></label>
      <label className={labelClass}>Signature<input className={inputClass} value={f.signature} onChange={(e) => setF({ ...f, signature: e.target.value })} /></label>
      <label className={labelClass}>Button label<input className={inputClass} value={f.ctaLabel} onChange={(e) => setF({ ...f, ctaLabel: e.target.value })} /></label>
      <label className={labelClass}>Button link<input className={inputClass} value={f.ctaHref} onChange={(e) => setF({ ...f, ctaHref: e.target.value })} /></label>
      <div className="sm:col-span-2 grid gap-4 sm:grid-cols-3">
        {(["img1", "img2", "img3"] as const).map((k, i) => <ImageUploadField key={k} label={`Photo ${i + 1}`} value={f[k]} onChange={(url) => setF({ ...f, [k]: url })} />)}
      </div>
      <SaveBar saving={saving} saved={saved} onClick={() => onSave({ scriptNote: f.scriptNote, title: f.title, body: f.body, signature: f.signature, ctaLabel: f.ctaLabel, ctaHref: f.ctaHref, images: [f.img1, f.img2, f.img3].filter(Boolean) })} />
    </div>
  );
}

function MarqueeEditor({ cfg, onSave, saving, saved }: { cfg: Record<string, unknown>; onSave: (config: Record<string, unknown>) => void; saving: boolean; saved: boolean }) {
  const [words, setWords] = useState<string[]>(() => strArr(cfg.words).length ? strArr(cfg.words) : ["Handmade", "Petal by petal", "KPink Studio"]);
  return (
    <div className="mt-5">
      <p className={`${labelClass} mb-2`}>Moving phrases <span className="font-normal text-[var(--kp-text)]/55">Shown in order, then repeated smoothly.</span></p>
      <div className="space-y-2">{words.map((word, index) => <div key={index} className="flex items-center gap-2"><label className="sr-only" htmlFor={`marquee-word-${index}`}>Marquee phrase {index + 1}</label><input id={`marquee-word-${index}`} className={inputClass} maxLength={80} value={word} onChange={(event) => setWords((current) => current.map((value, i) => i === index ? event.target.value : value))} placeholder="A short studio phrase"/><button type="button" disabled={words.length <= 1} onClick={() => setWords((current) => current.filter((_, i) => i !== index))} aria-label={`Remove phrase ${word || index + 1}`} className="rounded-full border border-[var(--kp-soft-pink)] p-2.5 text-[var(--kp-accent)] disabled:opacity-40"><Trash2 size={15}/></button></div>)}</div>
      <button type="button" onClick={() => setWords((current) => [...current, ""])} className="mt-3 inline-flex items-center gap-1.5 text-xs font-medium text-[var(--kp-accent)]"><Plus size={14}/> Add phrase</button>
      <SaveBar saving={saving} saved={saved} onClick={() => onSave({ words: words.map((word) => word.trim()).filter(Boolean) })} />
    </div>
  );
}

function InstagramEditor({ cfg, onSave, saving, saved }: { cfg: Record<string, unknown>; onSave: (config: Record<string, unknown>) => void; saving: boolean; saved: boolean }) {
  const [handle, setHandle] = useState(str(cfg.handle, "@kpinkstudioo"));
  const [profileUrl, setProfileUrl] = useState(str(cfg.profileUrl, "https://www.instagram.com/kpinkstudioo/"));
  const [tiles, setTiles] = useState(strArr(cfg.tiles).join("\n"));
  useEffect(() => { /* hydrate once */ }, []);
  return (
    <div className="mt-5 grid gap-4 sm:grid-cols-2">
      <label className={labelClass}>Instagram handle<input className={inputClass} value={handle} onChange={(e) => setHandle(e.target.value)} /></label>
      <label className={labelClass}>Profile URL<input className={inputClass} value={profileUrl} onChange={(e) => setProfileUrl(e.target.value)} /></label>
      <label className={`${labelClass} sm:col-span-2`}>Image URLs (one per line)<textarea className={inputClass} rows={5} value={tiles} onChange={(e) => setTiles(e.target.value)} placeholder={"/uploads/…\nhttps://…"} /></label>
      <SaveBar saving={saving} saved={saved} onClick={() => onSave({ handle, profileUrl, tiles: tiles.split("\n").map((t) => t.trim()).filter(Boolean) })} />
    </div>
  );
}

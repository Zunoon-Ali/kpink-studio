"use client";

import { useEffect, useState } from "react";
import { Check, LoaderCircle, Save } from "lucide-react";

type BrandingForm = {
  brandName: string; tagline: string; primaryColor: string; softPinkColor: string;
  backgroundColor: string; creamColor: string; textColor: string; accentColor: string;
  contactEmail: string; contactPhone: string; locationText: string; brandStory: string;
  footerText: string; announcementText: string; announcementLink: string;
  chatbotEnabled: boolean; chatbotWelcome: string;
  darkBackgroundColor: string; darkCreamColor: string; darkSoftPinkColor: string; darkTextColor: string;
  buttonColor: string; buttonTextColor: string; buttonHoverColor: string; buttonHoverTextColor: string;
  cardColor: string; darkCardColor: string; navColor: string; darkNavColor: string; footerColor: string; darkFooterColor: string;
  baseFontSize: number; headingFontWeight: number; bodyFontWeight: number; headingFont: string; bodyFont: string;
};

const INITIAL: BrandingForm = {
  brandName: "KPink Studio", tagline: "Made with Love, Gifted with Meaning.",
  primaryColor: "#986B5C", softPinkColor: "#E8DDD3", backgroundColor: "#F4EFE7",
  creamColor: "#FBF7EF", textColor: "#33252A", accentColor: "#512638",
  contactEmail: "hello@kpinkstudio.com", contactPhone: "", locationText: "Karachi, Pakistan",
  brandStory: "", footerText: "", announcementText: "", announcementLink: "",
  chatbotEnabled: true, chatbotWelcome: "",
  darkBackgroundColor: "#21151D", darkCreamColor: "#2C1D27", darkSoftPinkColor: "#563345", darkTextColor: "#FFF2F5",
  buttonColor: "#512638", buttonTextColor: "#FFFFFF", buttonHoverColor: "#7A3A59", buttonHoverTextColor: "#FFFFFF",
  cardColor: "#FBF7EF", darkCardColor: "#30212B", navColor: "#FBF7EF", darkNavColor: "#2C1D27", footerColor: "#512638", darkFooterColor: "#21151D",
  baseFontSize: 16, headingFontWeight: 600, bodyFontWeight: 400, headingFont: "Fraunces", bodyFont: "DM Sans",
};

const COLOR_FIELDS: Array<[keyof BrandingForm, string]> = [
  ["primaryColor", "Primary shade"], ["accentColor", "Accent shade"],
  ["softPinkColor", "Soft highlight"], ["backgroundColor", "Page background"],
  ["creamColor", "Section background"], ["textColor", "Text colour"],
  ["darkBackgroundColor", "Dark page background"], ["darkCreamColor", "Dark sections"], ["darkSoftPinkColor", "Dark borders/highlights"], ["darkTextColor", "Dark mode text"],
  ["buttonColor", "Button background"], ["buttonTextColor", "Button text"], ["buttonHoverColor", "Button hover background"], ["buttonHoverTextColor", "Button hover text"],
  ["cardColor", "Card background"], ["darkCardColor", "Dark card background"], ["navColor", "Navigation background"], ["darkNavColor", "Dark navigation background"], ["footerColor", "Footer background"], ["darkFooterColor", "Dark footer background"],
];

export default function AdminBrandingPage() {
  const [form, setForm] = useState<BrandingForm>(INITIAL);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [aiConfigured, setAIConfigured] = useState(false);
  const [aiProvider, setAIProvider] = useState("missing");
  const [testingAI, setTestingAI] = useState(false);
  const [aiStatus, setAIStatus] = useState("");

  useEffect(() => {
    fetch("/api/admin/branding")
      .then(async (response) => {
        if (!response.ok) throw new Error("Could not load your studio settings.");
        const data = await response.json();
        setAIConfigured(Boolean(data.aiConfigured));
        setAIProvider(String(data.aiProvider || "missing"));
        const settings = Object.fromEntries(Object.entries(data).filter(([key]) => !["aiConfigured", "aiProvider"].includes(key)));
        setForm({ ...INITIAL, ...settings, contactPhone: data.contactPhone ?? "", announcementLink: data.announcementLink ?? "", announcementText: data.announcementText ?? "" });
      })
      .catch((reason: unknown) => setError(reason instanceof Error ? reason.message : "Could not load settings."))
      .finally(() => setLoading(false));
  }, []);

  function update<K extends keyof BrandingForm>(key: K, value: BrandingForm[K]) {
    setForm((current) => ({ ...current, [key]: value }));
    setMessage("");
    setError("");
  }

  async function handleSave(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSaving(true); setMessage(""); setError("");
    try {
      const response = await fetch("/api/admin/branding", {
        method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify(form),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Your changes could not be saved.");
      setMessage("Your studio settings are live on the storefront.");
    } catch (reason: unknown) {
      setError(reason instanceof Error ? reason.message : "Your changes could not be saved.");
    } finally { setSaving(false); }
  }

  async function testAI() {
    setTestingAI(true);
    setAIStatus("");
    try {
      const response = await fetch("/api/admin/branding/chatbot-test", { method: "POST" });
      const result = await response.json();
      if (!response.ok) throw new Error(result.message || "AI connection check failed.");
      setAIProvider(result.provider);
      setAIStatus(`Connected to ${result.model}. AI replies are available.`);
    } catch (reason) {
      setAIStatus(reason instanceof Error ? reason.message : "AI connection check failed.");
    } finally {
      setTestingAI(false);
    }
  }

  const inputClass = "mt-1.5 w-full rounded-xl border border-[var(--kp-soft-pink)] bg-white px-3.5 py-2.5 text-sm outline-none transition focus:border-[var(--kp-accent)]";
  const labelClass = "block text-xs font-medium text-[var(--kp-text)]";

  if (loading) return <div className="flex items-center gap-2 p-8 text-sm text-[var(--kp-text)]/65"><LoaderCircle className="h-4 w-4 animate-spin" /> Loading studio settings…</div>;

  return (
    <div className="admin-page mx-auto max-w-5xl pb-12">
      <div className="admin-page-heading mb-8 flex flex-wrap items-end justify-between gap-4">
        <div><p className="text-xs font-semibold uppercase tracking-[.2em] text-[var(--kp-accent)]">Make it yours</p><h1 className="mt-2 font-serif-display text-3xl font-semibold">Studio &amp; storefront</h1><p className="mt-2 max-w-xl text-sm text-[var(--kp-text)]/65">Shape the details customers see, from your colour palette to the note at the top of the shop.</p></div>
        <a href="/" target="_blank" rel="noreferrer" className="text-xs font-medium text-[var(--kp-accent)] underline underline-offset-4">Preview storefront ↗</a>
      </div>
      <form onSubmit={handleSave} className="space-y-6">
        <section className="rounded-2xl border border-[var(--kp-soft-pink)] bg-white p-5 sm:p-7">
          <p className="text-[10px] font-semibold uppercase tracking-[.18em] text-[var(--kp-accent)]">01 · Your studio</p>
          <div className="mt-5 grid gap-4 sm:grid-cols-2">
            <label className={labelClass}>Studio name<input className={inputClass} value={form.brandName} maxLength={80} onChange={(e) => update("brandName", e.target.value)} required /></label>
            <label className={labelClass}>Tagline<input className={inputClass} value={form.tagline} maxLength={200} onChange={(e) => update("tagline", e.target.value)} /></label>
            <label className={`${labelClass} sm:col-span-2`}>Your story<textarea className={inputClass} rows={4} maxLength={2000} value={form.brandStory} onChange={(e) => update("brandStory", e.target.value)} placeholder="Tell customers what makes your creations special…" /></label>
          </div>
        </section>

        <section className="rounded-2xl border border-[var(--kp-soft-pink)] bg-white p-5 sm:p-7">
          <p className="text-[10px] font-semibold uppercase tracking-[.18em] text-[var(--kp-accent)]">02 · Your palette</p>
          <div className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {COLOR_FIELDS.slice(0, 6).map(([key, label]) => <label key={key} className="flex items-center gap-3 rounded-xl border border-[var(--kp-soft-pink)] p-3 text-xs font-medium"><input type="color" className="h-10 w-12 cursor-pointer rounded-lg border-0 bg-transparent" value={String(form[key])} onChange={(e) => update(key, e.target.value)} /><span>{label}<small className="mt-1 block font-mono text-[10px] text-[var(--kp-text)]/55">{String(form[key]).toUpperCase()}</small></span></label>)}
          </div>
          <p className="mt-6 text-[10px] font-semibold uppercase tracking-[.18em] text-[var(--kp-accent)]">Buttons, cards, navigation &amp; footer</p>
          <div className="mt-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {COLOR_FIELDS.slice(6).map(([key, label]) => <label key={key} className="flex items-center gap-3 rounded-xl border border-[var(--kp-soft-pink)] p-3 text-xs font-medium"><input type="color" className="h-10 w-12 cursor-pointer rounded-lg border-0 bg-transparent" value={String(form[key])} onChange={(e) => update(key, e.target.value)} /><span>{label}<small className="mt-1 block font-mono text-[10px] text-[var(--kp-text)]/55">{String(form[key]).toUpperCase()}</small></span></label>)}
          </div>
          <p className="mt-6 text-[10px] font-semibold uppercase tracking-[.18em] text-[var(--kp-accent)]">Typography</p>
          <div className="mt-3 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <label className={labelClass}>Heading font<select className={inputClass} value={form.headingFont} onChange={(e) => update("headingFont", e.target.value)}><option>Fraunces</option><option>Playfair Display</option></select></label>
            <label className={labelClass}>Body font<select className={inputClass} value={form.bodyFont} onChange={(e) => update("bodyFont", e.target.value)}><option>DM Sans</option><option>Plus Jakarta Sans</option></select></label>
            <label className={labelClass}>Overall text size<select className={inputClass} value={form.baseFontSize} onChange={(e) => update("baseFontSize", Number(e.target.value))}>{[14, 15, 16, 17, 18, 19, 20].map((size) => <option key={size} value={size}>{size}px</option>)}</select></label>
            <label className={labelClass}>Heading weight<select className={inputClass} value={form.headingFontWeight} onChange={(e) => update("headingFontWeight", Number(e.target.value))}>{[400, 500, 600, 700, 800].map((weight) => <option key={weight}>{weight}</option>)}</select></label>
            <label className={labelClass}>Body weight<select className={inputClass} value={form.bodyFontWeight} onChange={(e) => update("bodyFontWeight", Number(e.target.value))}>{[300, 400, 500, 600, 700].map((weight) => <option key={weight}>{weight}</option>)}</select></label>
          </div>
        </section>

        <section className="rounded-2xl border border-[var(--kp-soft-pink)] bg-white p-5 sm:p-7">
          <p className="text-[10px] font-semibold uppercase tracking-[.18em] text-[var(--kp-accent)]">03 · A warm welcome</p>
          <div className="mt-5 grid gap-4 sm:grid-cols-2">
            <label className={`${labelClass} sm:col-span-2`}>Announcement bar<input className={inputClass} value={form.announcementText} maxLength={200} onChange={(e) => update("announcementText", e.target.value)} placeholder="A small note at the top of every page" /></label>
            <label className={`${labelClass} sm:col-span-2`}>Announcement link<input className={inputClass} type="text" value={form.announcementLink} maxLength={500} onChange={(e) => update("announcementLink", e.target.value)} placeholder="/collections or https://…" /></label>
            <label className={labelClass}>Contact email<input className={inputClass} type="email" value={form.contactEmail} onChange={(e) => update("contactEmail", e.target.value)} /></label>
            <label className={labelClass}>Phone<input className={inputClass} value={form.contactPhone} maxLength={30} onChange={(e) => update("contactPhone", e.target.value)} /></label>
            <label className={labelClass}>Studio location<input className={inputClass} value={form.locationText} maxLength={120} onChange={(e) => update("locationText", e.target.value)} /></label>
            <label className={labelClass}>Footer note<input className={inputClass} value={form.footerText} maxLength={200} onChange={(e) => update("footerText", e.target.value)} /></label>
          </div>
        </section>

        <section className="rounded-2xl border border-[var(--kp-soft-pink)] bg-white p-5 sm:p-7">
          <p className="text-[10px] font-semibold uppercase tracking-[.18em] text-[var(--kp-accent)]">04 · Studio helper</p>
          <p className="mt-3 max-w-3xl text-sm leading-6 text-[var(--kp-text)]/70">The public assistant retrieves active product descriptions, categories, collections, FAQs, and social links, then uses the configured AI provider to draft a grounded reply. It does not receive order/customer records, inventory costs, or product prices. Free OpenRouter models have a limited daily allowance. Update the public source information in Products, Catalog, FAQs, and Social Links.</p>
          <div className={`mt-4 rounded-xl border p-3 text-xs ${aiConfigured ? "border-emerald-200 bg-emerald-50 text-emerald-900" : "border-amber-200 bg-amber-50 text-amber-900"}`} role="status"><strong>AI provider: {aiProvider === "openrouter-free" ? "OpenRouter Free" : aiProvider === "gemini" ? "Gemini" : "not configured"}.</strong> {aiConfigured ? "Run a live connection check; a key being present does not guarantee the provider's free quota is available." : "For a no-card option, add OPENROUTER_API_KEY in Vercel. Gemini uses GEMINI_API_KEY and may require Google billing for your project."}</div>
          <div className="mt-3 flex flex-wrap items-center gap-3"><button type="button" disabled={testingAI} onClick={() => void testAI()} className="inline-flex min-h-10 items-center gap-2 rounded-full border border-[var(--kp-accent)] px-4 text-xs font-semibold text-[var(--kp-accent)] transition hover:bg-[var(--kp-soft-pink)] disabled:opacity-60">{testingAI && <LoaderCircle size={14} className="animate-spin" />}{testingAI ? "Testing AI…" : "Test AI connection"}</button>{aiStatus && <span className="text-xs text-[var(--kp-text)]/80" role="status">{aiStatus}</span>}</div>
          <label className="mt-5 flex items-center gap-3 text-sm"><input type="checkbox" checked={form.chatbotEnabled} onChange={(e) => update("chatbotEnabled", e.target.checked)} className="h-4 w-4 accent-[var(--kp-accent)]" />Show the shopping helper on the storefront</label>
          <label className={`${labelClass} mt-4 block`}>Welcome message<textarea className={inputClass} rows={2} maxLength={500} value={form.chatbotWelcome} onChange={(e) => update("chatbotWelcome", e.target.value)} /></label>
        </section>

        <div className="sticky bottom-3 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[var(--kp-soft-pink)] bg-[var(--kp-bg)]/95 p-3 shadow-lg backdrop-blur">
          <p role="status" className={`m-0 flex items-center gap-2 text-xs ${error ? "text-red-700" : "text-green-800"}`}>{error ? error : message ? <><Check size={15} />{message}</> : "Your changes save to the studio database."}</p>
          <button type="submit" disabled={saving} className="inline-flex min-h-10 items-center gap-2 rounded-full bg-[var(--kp-accent)] px-5 text-xs font-semibold text-white disabled:opacity-60">{saving ? <LoaderCircle size={15} className="animate-spin" /> : <Save size={15} />}{saving ? "Saving…" : "Save changes"}</button>
        </div>
      </form>
    </div>
  );
}

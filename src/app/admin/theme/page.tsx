"use client";

import { useEffect, useState } from "react";

export default function AdminThemePage() {
  const [form, setForm] = useState({
    primaryColor: "#E8789A",
    softPinkColor: "#F6C9D3",
    backgroundColor: "#FFF6EF",
    creamColor: "#FFF6EF",
    textColor: "#2B1810",
    accentColor: "#6B1F36",
    headingFont: "Fraunces",
    bodyFont: "DM Sans",
  });
  const [saved, setSaved] = useState("");

  useEffect(() => {
    fetch("/api/admin/branding")
      .then((r) => r.json())
      .then((d) => {
        if (d.primaryColor) {
          setForm({
            primaryColor: d.primaryColor,
            softPinkColor: d.softPinkColor,
            backgroundColor: d.backgroundColor,
            creamColor: d.creamColor,
            textColor: d.textColor,
            accentColor: d.accentColor,
            headingFont: d.headingFont || "Fraunces",
            bodyFont: d.bodyFont || "DM Sans",
          });
        }
      })
      .catch(() => {});
  }, []);

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    setSaved("");
    const res = await fetch("/api/admin/branding", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(form),
    });
    if (res.ok) setSaved("Theme & typography saved to database!");
  }

  return (
    <div className="mx-auto max-w-3xl">
      <p className="text-xs font-semibold uppercase tracking-[0.22em] text-[var(--gold)]">
        Appearance
      </p>
      <h1 className="mt-1 font-display text-3xl font-semibold text-[var(--maroon)]">
        Theme, Colors &amp; Typography
      </h1>

      <form
        onSubmit={handleSave}
        className="mt-8 space-y-6 rounded-3xl border border-[var(--gold)]/30 bg-white/90 p-6 shadow-sm"
      >
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3">
          {[
            ["primaryColor", "Primary Rose"],
            ["softPinkColor", "Blush Pink"],
            ["accentColor", "Maroon Accent"],
            ["backgroundColor", "Page Cream"],
            ["textColor", "Body Text"],
          ].map(([key, label]) => (
            <label key={key} className="text-xs font-medium text-[var(--maroon)]">
              {label}
              <input
                type="color"
                value={form[key as keyof typeof form]}
                onChange={(e) => setForm({ ...form, [key]: e.target.value })}
                className="mt-1.5 block h-10 w-full cursor-pointer rounded-xl border border-[var(--gold)]/30"
              />
            </label>
          ))}
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <label className="text-xs font-medium text-[var(--maroon)]">
            Heading Font Family
            <select
              value={form.headingFont}
              onChange={(e) => setForm({ ...form, headingFont: e.target.value })}
              className="mt-1.5 w-full rounded-2xl border border-[var(--gold)]/40 bg-[var(--cream)]/50 px-4 py-2.5 text-sm"
            >
              <option value="Fraunces">Fraunces (Editorial Serif)</option>
              <option value="Playfair Display">Playfair Display</option>
            </select>
          </label>
          <label className="text-xs font-medium text-[var(--maroon)]">
            Body Font Family
            <select
              value={form.bodyFont}
              onChange={(e) => setForm({ ...form, bodyFont: e.target.value })}
              className="mt-1.5 w-full rounded-2xl border border-[var(--gold)]/40 bg-[var(--cream)]/50 px-4 py-2.5 text-sm"
            >
              <option value="DM Sans">DM Sans</option>
              <option value="Plus Jakarta Sans">Plus Jakarta Sans</option>
            </select>
          </label>
        </div>

        {saved && <p className="text-xs font-medium text-green-700">{saved}</p>}
        <button
          type="submit"
          className="rounded-full bg-[var(--maroon)] px-7 py-3 text-sm font-semibold text-[var(--cream)] hover:bg-[var(--burgundy)]"
        >
          Save Theme &amp; Fonts
        </button>
      </form>
    </div>
  );
}

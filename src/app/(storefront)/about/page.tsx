import { brandingService } from "@/services/branding.service";
import { getPageSections } from "@/lib/cms";
import { Flower2 } from "lucide-react";
import type { Metadata } from "next";

export const instant = false;
export const metadata: Metadata = {
  title: "Our Story",
  description: "Meet the hands and heart behind K Pink Studio's handmade flowers, keepsakes and meaningful gifts.",
  alternates: { canonical: "/about" },
};

export default async function AboutPage() {
  const [settings, sections] = await Promise.all([
    brandingService.getSettings(),
    getPageSections("about"),
  ]);

  return (
    <div className="mx-auto max-w-4xl px-4 py-16 sm:px-6">
      <div className="text-center">
        <Flower2 className="mx-auto h-10 w-10 text-[var(--kp-accent)]" />
        <h1 className="mt-4 font-serif-display text-4xl font-semibold">
          About {settings.brandName}
        </h1>
        <p className="mt-2 text-sm uppercase tracking-widest text-[var(--kp-accent)]">
          {settings.tagline}
        </p>
      </div>

      <div className="mt-10 rounded-3xl border border-[var(--kp-soft-pink)] bg-white p-8 leading-relaxed text-[var(--kp-text)]/85 shadow-sm">
        <p className="text-lg">{settings.brandStory}</p>
        {sections.length > 0 && <div className="mt-8 grid gap-6 sm:grid-cols-2">
          {sections.map((section) => <section key={section.id} className="rounded-2xl bg-[var(--kp-cream)] p-5">
            {section.title && <h2 className="font-serif-display text-xl font-semibold">{section.title}</h2>}
            {section.subtitle && <p className="mt-2 text-xs font-medium uppercase tracking-wide text-[var(--kp-accent)]">{section.subtitle}</p>}
            {section.body && <p className="mt-2 whitespace-pre-line text-sm leading-relaxed text-[var(--kp-text)]/75">{section.body}</p>}
          </section>)}
        </div>}
      </div>
    </div>
  );
}

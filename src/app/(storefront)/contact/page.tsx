import type { Metadata } from "next";
import { Camera, MessageCircle, Music2, Users, ArrowUpRight } from "lucide-react";
import { brandingService } from "@/services/branding.service";
import { getSocialLinks } from "@/lib/cms";

export const instant = false;
export const metadata: Metadata = {
  title: "Contact the Studio",
  description: "Connect with KPink Studio on WhatsApp, Instagram, Facebook, or TikTok for handmade gift questions and new updates.",
  alternates: { canonical: "/contact" },
};

const CONTACT_CHANNELS = [
  { platform: "WhatsApp Channel", handle: "KPink Studio updates", url: "https://whatsapp.com/channel/0029Vb9pr0PFcowCoSaKxM1U", Icon: MessageCircle, note: "Follow the channel for new pieces and studio updates." },
  { platform: "Instagram", handle: "@kpinkstudioo", url: "https://www.instagram.com/kpinkstudioo/", Icon: Camera, note: "Send us a DM about custom gifts or orders." },
  { platform: "Facebook", handle: "KPink Studio", url: "https://www.facebook.com/share/1CKHgdDXXY/", Icon: Users, note: "Follow the page and leave a comment—we read them." },
  { platform: "TikTok", handle: "@kpinkstudio20", url: "https://www.tiktok.com/@kpinkstudio20", Icon: Music2, note: "Follow for handmade videos and new releases." },
];

export default async function ContactPage() {
  const [settings, socials] = await Promise.all([
    brandingService.getSettings(),
    getSocialLinks(),
  ]);
  const channels = CONTACT_CHANNELS.map((fallback) => {
    const configured = socials.find((social) => social.platform.toLowerCase() === fallback.platform.toLowerCase());
    return configured ? { ...fallback, url: configured.url, handle: configured.handle || fallback.handle } : fallback;
  });

  return (
    <div className="mx-auto max-w-5xl px-4 py-16 sm:px-6 lg:px-8">
      <header className="mx-auto max-w-2xl text-center">
        <span className="text-xs font-semibold uppercase tracking-[0.2em] text-[var(--kp-accent)]">We’re here on social</span>
        <h1 className="mt-3 font-serif-display text-4xl font-semibold sm:text-5xl">Connect with {settings.brandName}</h1>
        <p className="mt-5 text-base leading-7 text-[var(--kp-text)]/75">
          We’re active on WhatsApp and social media—there’s no email contact. For a custom order or a question, DM us on Instagram. For new pieces and studio news, follow our channels.
        </p>
      </header>

      <section className="mt-12 grid gap-4 sm:grid-cols-2" aria-label="KPink Studio social channels">
        {channels.map(({ platform, handle, url, Icon, note }) => (
          <a key={platform} href={url} target="_blank" rel="noopener noreferrer" className="group flex min-h-40 min-w-0 items-start gap-4 rounded-3xl border border-[var(--kp-soft-pink)] bg-white p-6 shadow-sm transition-colors hover:border-[var(--kp-accent)]/50 hover:bg-[var(--kp-cream)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--kp-accent)]">
            <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-[var(--kp-cream)] text-[var(--kp-accent)]"><Icon size={22} aria-hidden="true" /></span>
            <span className="min-w-0 flex-1">
              <span className="flex items-center justify-between gap-2 font-semibold text-[var(--kp-text)]"><span>{platform}</span><ArrowUpRight size={16} className="shrink-0 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" aria-hidden="true" /></span>
              <span className="mt-1 block break-words text-sm text-[var(--kp-accent)]">{handle}</span>
              <span className="mt-3 block text-sm leading-6 text-[var(--kp-text)]/70">{note}</span>
            </span>
          </a>
        ))}
      </section>

      <p className="mt-8 text-center text-sm leading-6 text-[var(--kp-text)]/70">
        Follow, like, and leave a comment to support our small studio. We love hearing what you think.
      </p>
      <p className="mt-3 text-center text-xs text-[var(--kp-text)]/55">{settings.locationText}</p>
    </div>
  );
}

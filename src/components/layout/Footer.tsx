"use client";

import Link from "next/link";
import { Camera, CirclePlay, Flower2, Link2, MessageCircle, Music2, Users } from "lucide-react";

export interface FooterLink {
  label: string;
  href: string;
}

export interface FooterSocial {
  platform: string;
  handle: string;
  url: string;
}

const DEFAULT_LINKS: FooterLink[] = [
  { label: "Catalog", href: "/products" },
  { label: "Collections", href: "/collections" },
  { label: "Our Story", href: "/about" },
  { label: "Contact", href: "/contact" },
];
const DEFAULT_SOCIALS: FooterSocial[] = [
  { platform: "Instagram", handle: "@kpinkstudioo", url: "https://www.instagram.com/kpinkstudioo/" },
  { platform: "TikTok", handle: "@kpinkstudio20", url: "https://www.tiktok.com/@kpinkstudio20" },
  { platform: "Facebook", handle: "KPink Studio", url: "https://www.facebook.com/share/1CKHgdDXXY/" },
  { platform: "WhatsApp Channel", handle: "Channel", url: "https://whatsapp.com/channel/0029Vb9pr0PFcowCoSaKxM1U" },
];

export function Footer({
  links,
  socials,
}: {
  links?: FooterLink[];
  socials?: FooterSocial[];
}) {
  const shopLinks = [...DEFAULT_LINKS, ...(links ?? []).filter((link) => link.href !== "/products" && !DEFAULT_LINKS.some((fallback) => fallback.href === link.href))];
  const socialByPlatform = new Map(DEFAULT_SOCIALS.map((social) => [social.platform.toLowerCase().split(" ")[0], social]));
  for (const social of socials ?? []) socialByPlatform.set(social.platform.toLowerCase().split(" ")[0], social);
  const visibleSocials = [...socialByPlatform.values()];
  const socialIcon = (platform: string) => {
    const value = platform.toLowerCase();
    if (value.includes("instagram")) return Camera;
    if (value.includes("facebook")) return Users;
    if (value.includes("youtube")) return CirclePlay;
    if (value.includes("whatsapp")) return MessageCircle;
    if (value.includes("tiktok")) return Music2;
    return Link2;
  };

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  return (
    <footer className="store-footer bg-[var(--burgundy)] text-[var(--cream)]">
      <div className="mx-auto max-w-7xl px-6 pt-20 pb-12">
        <div className="grid gap-12 border-b border-[var(--gold)]/25 pb-16 lg:grid-cols-2">
          <div className="max-w-lg">
            <p className="font-script text-2xl text-[var(--blush-pink)]">
              Follow along for new blooms
            </p>
            <p className="mt-3 text-sm leading-6 text-[var(--cream)]/75">
              New pieces and studio updates are shared on our socials. Follow, like, and leave a comment—we love hearing from you.
            </p>
            <Link href="/contact" className="mt-4 inline-flex rounded-full border border-[var(--gold)]/40 px-4 py-2 text-xs font-semibold text-[var(--gold-light)] transition-colors hover:bg-white/10 hover:text-[var(--cream)]">
              Visit our socials
            </Link>
          </div>

          <div className="grid grid-cols-2 gap-8 sm:grid-cols-2">
            <div>
              <h3 className="text-xs font-semibold uppercase tracking-[0.2em] text-[var(--gold-light)]">
                Come on in
              </h3>
              <ul className="mt-4 space-y-2.5 text-sm text-[var(--cream)]/80">
                {shopLinks.map((l) => (
                  <li key={l.href + l.label}>
                    <Link href={l.href} className="hover:text-[var(--blush-pink)]">
                      {l.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            {visibleSocials.length > 0 && (
              <div>
                <h3 className="text-xs font-semibold uppercase tracking-[0.2em] text-[var(--gold-light)]">
                  A little more lovely
                </h3>
                <ul className="mt-4 flex flex-wrap gap-3 text-sm text-[var(--cream)]/80">
                  {visibleSocials.map((s) => (
                    <li key={s.url}>
                      <a
                        href={s.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-2 rounded-full border border-[var(--gold)]/35 px-3 py-2 hover:text-[var(--blush-pink)]"
                        aria-label={`${s.platform}${s.handle ? ` ${s.handle}` : ""}`}
                      >
                        {(() => { const Icon = socialIcon(s.platform); return <Icon size={16} aria-hidden="true" />; })()}
                        <span>{s.handle || (s.platform.toLowerCase().includes("tiktok") ? "@kpinkstudio20" : s.platform.toLowerCase().includes("instagram") ? "@kpinkstudioo" : s.platform.toLowerCase().includes("whatsapp") ? "Channel" : "@kpinkstudio")}</span>
                      </a>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        </div>

        <div className="py-10 text-center">
          <p className="font-display text-[13vw] font-semibold leading-none tracking-tight text-[var(--blush-pink)]/90 sm:text-[10vw]">
            KPink Studio
          </p>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-4 border-t border-[var(--gold)]/20 pt-6 text-xs text-[var(--cream)]/70">
          <p>© {new Date().getFullYear()} KPink Studio · Handmade in Karachi</p>
          <div className="flex items-center gap-5">
            <Link href="/privacy-policy" className="hover:text-[var(--cream)]">Privacy</Link>
            <Link href="/terms" className="hover:text-[var(--cream)]">Terms</Link>
            <button
              type="button"
              onClick={scrollToTop}
              className="inline-flex items-center gap-1.5 rounded-full border border-[var(--gold)]/40 px-3 py-1 text-[var(--gold-light)] hover:bg-white/10"
            >
              <Flower2 className="h-3.5 w-3.5" /> Back to top
            </button>
          </div>
        </div>
      </div>
    </footer>
  );
}

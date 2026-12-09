"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Sparkles, X } from "lucide-react";

interface PromoModalProps {
  title?: string;
  description?: string;
  ctaLabel?: string;
  ctaHref?: string;
}

export function PromoModal({
  title = "Exclusive Studio Bundle",
  description = "Handcrafted pipe-cleaner bouquet + crochet charm with complimentary gift wrapping.",
  ctaLabel = "Explore Bundles",
  ctaHref = "/bundles",
}: PromoModalProps) {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (sessionStorage.getItem("kpink_promo_seen")) return;
    const timer = setTimeout(() => {
      setOpen(true);
      sessionStorage.setItem("kpink_promo_seen", "1");
    }, 30_000);
    return () => clearTimeout(timer);
  }, []);

  if (!open) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Exclusive Offer"
      className="fixed inset-0 z-50 flex items-center justify-center bg-[var(--black)]/55 p-4 backdrop-blur-xs"
    >
      <div className="relative w-full max-w-md overflow-hidden rounded-[2rem] border border-[var(--gold)]/50 bg-[var(--cream)] p-8 text-center shadow-2xl">
        <button
          type="button"
          onClick={() => setOpen(false)}
          aria-label="Close offer"
          className="absolute right-4 top-4 rounded-full p-2 text-[var(--maroon)] hover:bg-[var(--blush-pink)]/50"
        >
          <X className="h-4 w-4" />
        </button>

        <span className="inline-flex items-center gap-1.5 rounded-full bg-[var(--blush-pink)]/60 px-3 py-1 text-[11px] font-semibold uppercase tracking-widest text-[var(--maroon)]">
          <Sparkles className="h-3.5 w-3.5 text-[var(--gold)]" />
          Studio Offer
        </span>
        <h2 className="mt-4 font-display text-3xl font-medium text-[var(--maroon)]">
          {title}
        </h2>
        <p className="mt-2 text-sm text-[var(--dark-brown)]/80">{description}</p>

        <Link
          href={ctaHref}
          onClick={() => setOpen(false)}
          className="mt-6 inline-block rounded-full bg-[var(--maroon)] px-7 py-3 text-sm font-medium text-[var(--cream)] hover:bg-[var(--burgundy)]"
        >
          {ctaLabel}
        </Link>
      </div>
    </div>
  );
}

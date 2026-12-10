"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Sparkles, X } from "lucide-react";

interface PopupCampaign {
  id: string;
  title: string;
  description?: string | null;
  imageUrl?: string | null;
  ctaLabel?: string | null;
  ctaHref?: string | null;
  couponCode?: string | null;
  delaySeconds?: number;
  frequencyDays?: number;
}

const STORAGE_KEY = "kpink_promo_seen";

export function PromoModal({ campaign }: { campaign?: PopupCampaign | null }) {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (!campaign) return;
    const seen = sessionStorage.getItem(STORAGE_KEY);
    const lastSeen = seen ? Number(seen) : 0;
    const frequencyMs = Math.max(1, campaign.frequencyDays ?? 7) * 24 * 60 * 60 * 1000;
    if (lastSeen && Date.now() - lastSeen < frequencyMs) return;

    const timer = setTimeout(() => {
      setOpen(true);
      sessionStorage.setItem(STORAGE_KEY, String(Date.now()));
    }, Math.max(1, campaign.delaySeconds ?? 30) * 1000);
    return () => clearTimeout(timer);
  }, [campaign]);

  if (!open || !campaign) return null;

  const dismiss = () => {
    sessionStorage.setItem(STORAGE_KEY, String(Date.now()));
    setOpen(false);
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Exclusive Offer"
      className="fixed inset-0 z-50 flex items-center justify-center bg-[var(--black)]/55 p-4 backdrop-blur-xs"
    >
      <div className="relative w-full max-w-md overflow-hidden rounded-[2rem] border border-[var(--gold)]/50 bg-[var(--cream)] text-center shadow-2xl">
        <button
          type="button"
          onClick={dismiss}
          aria-label="Close offer"
          className="absolute right-4 top-4 z-10 rounded-full p-2 text-[var(--maroon)] hover:bg-[var(--blush-pink)]/50"
        >
          <X className="h-4 w-4" />
        </button>

        {campaign.imageUrl && (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={campaign.imageUrl}
            alt={campaign.title}
            className="h-48 w-full object-cover"
          />
        )}

        <div className="p-8">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-[var(--blush-pink)]/60 px-3 py-1 text-[11px] font-semibold uppercase tracking-widest text-[var(--maroon)]">
            <Sparkles className="h-3.5 w-3.5 text-[var(--gold)]" />
            Studio Offer
          </span>
          <h2 className="mt-4 font-display text-3xl font-medium text-[var(--maroon)]">
            {campaign.title}
          </h2>
          {campaign.description && (
            <p className="mt-2 text-sm text-[var(--dark-brown)]/80">{campaign.description}</p>
          )}
          {campaign.couponCode && (
            <p className="mt-3 inline-block rounded-full border border-dashed border-[var(--gold)] px-4 py-1.5 text-xs font-semibold uppercase tracking-widest text-[var(--maroon)]">
              Code: {campaign.couponCode}
            </p>
          )}

          {campaign.ctaHref && campaign.ctaLabel && (
            <Link
              href={campaign.ctaHref}
              onClick={dismiss}
              className="mt-6 inline-block rounded-full bg-[var(--maroon)] px-7 py-3 text-sm font-medium text-[var(--cream)] hover:bg-[var(--burgundy)]"
            >
              {campaign.ctaLabel}
            </Link>
          )}
        </div>
      </div>
    </div>
  );
}

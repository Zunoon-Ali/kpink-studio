"use client";

import { Star } from "lucide-react";
import { TESTIMONIALS } from "@/data/stories";

export function TestimonialsSection() {
  return (
    <section className="bg-[var(--dark-brown)] px-6 py-24 text-[var(--cream)]">
      <div className="mx-auto max-w-7xl">
        <div className="text-center">
          <p className="text-xs font-semibold uppercase tracking-[0.25em] text-[var(--gold-light)]">
            Kind Words
          </p>
          <h2 className="mt-2 font-display text-3xl font-medium sm:text-5xl">
            Little notes from <span className="italic text-[var(--blush-pink)]">happy hands.</span>
          </h2>
        </div>

        <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {TESTIMONIALS.map((t, i) => (
            <div
              key={i}
              className="flex flex-col justify-between rounded-3xl border border-[var(--gold)]/25 bg-white/5 p-6"
            >
              <div>
                <div className="flex gap-1 text-[var(--gold-light)]">
                  {Array.from({ length: 5 }).map((_, s) => (
                    <Star key={s} className="h-3.5 w-3.5 fill-current" />
                  ))}
                </div>
                <p className="mt-4 text-sm leading-relaxed text-[var(--cream)]/90">
                  &ldquo;{t.quote}&rdquo;
                </p>
              </div>
              <p className="mt-5 text-xs font-semibold uppercase tracking-widest text-[var(--blush-pink)]">
                {t.name} · {t.city}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

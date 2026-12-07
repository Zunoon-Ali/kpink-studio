"use client";

import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { COLLECTIONS } from "@/data/collections";
import { SafeImage } from "@/components/ui/SafeImage";

export function CollectionsHorizontal() {
  return (
    <section className="bg-[var(--cream)] px-6 py-24">
      <div className="mx-auto max-w-7xl">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.25em] text-[var(--gold)]">
              Curated Worlds
            </p>
            <h2 className="mt-2 font-display text-4xl font-medium text-[var(--maroon)] sm:text-6xl">
              Pieces to <span className="italic text-[var(--rose-pink)]">keep close.</span>
            </h2>
          </div>
          <Link
            href="/collections"
            className="text-sm font-medium text-[var(--maroon)] underline decoration-[var(--gold)] underline-offset-4 hover:text-[var(--hot-pink)]"
          >
            See all collections →
          </Link>
        </div>

        <div className="mt-12 flex gap-6 overflow-x-auto pb-6 snap-x snap-mandatory">
          {COLLECTIONS.map((col) => (
            <Link
              key={col.slug}
              href={`/collections/${col.slug}`}
              data-cursor="View"
              className="group relative flex h-[420px] w-[280px] shrink-0 snap-start flex-col justify-between overflow-hidden arch-mask border border-[var(--gold)]/35 bg-[var(--blush-pink)]/25 p-5 transition-transform duration-500 hover:-translate-y-2 sm:w-[310px]"
            >
              <div className="relative z-10 flex items-center justify-between">
                <span className="rounded-full bg-[var(--cream)]/90 px-3 py-1 font-display text-xs font-semibold text-[var(--maroon)]">
                  {col.num}
                </span>
                <span className="flex h-8 w-8 items-center justify-center rounded-full bg-[var(--cream)]/90 text-[var(--gold)] opacity-0 transition-all group-hover:opacity-100">
                  <ArrowUpRight className="h-4 w-4" />
                </span>
              </div>

              <div className="absolute inset-0">
                <SafeImage
                  src={col.image}
                  alt={col.title}
                  fill
                  className="object-cover transition-transform duration-700 group-hover:scale-105"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[var(--burgundy)]/85 via-transparent to-transparent" />
              </div>

              <div className="relative z-10 text-[var(--cream)]">
                <h3 className="font-display text-2xl font-medium">{col.title}</h3>
                <p className="mt-1 text-xs text-[var(--blush-pink)]">{col.subtitle}</p>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}

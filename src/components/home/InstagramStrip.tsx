"use client";

import { Camera } from "lucide-react";
import { SafeImage } from "@/components/ui/SafeImage";

const TILES = [
  "/images/ig-01.jpg",
  "/images/ig-02.jpg",
  "/images/ig-03.jpg",
  "/images/ig-04.jpg",
  "/images/ig-05.jpg",
];

export function InstagramStrip() {
  return (
    <section className="bg-[var(--cream)] px-6 py-24">
      <div className="mx-auto max-w-7xl">
        <div className="text-center">
          <a
            href="https://www.instagram.com/kpinkstudioo/"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.25em] text-[var(--maroon)] hover:text-[var(--hot-pink)]"
          >
            <Camera className="h-4 w-4" /> Follow along @kpinkstudioo
          </a>
        </div>

        <div className="mt-10 grid grid-cols-2 gap-4 sm:grid-cols-5">
          {TILES.map((src, i) => (
            <a
              key={src}
              href="https://www.instagram.com/kpinkstudioo/"
              target="_blank"
              rel="noopener noreferrer"
              className={`group relative aspect-[3/4] overflow-hidden rounded-3xl border border-[var(--gold)]/30 ${
                i % 2 === 1 ? "sm:translate-y-6" : ""
              }`}
            >
              <SafeImage
                src={src}
                alt={`KPink Studio Instagram ${i + 1}`}
                fill
                className="object-cover transition-transform duration-500 group-hover:scale-105"
              />
              <div className="absolute inset-0 flex items-center justify-center bg-[var(--maroon)]/40 opacity-0 transition-opacity group-hover:opacity-100">
                <Camera className="h-6 w-6 text-white" />
              </div>
            </a>
          ))}
        </div>
      </div>
    </section>
  );
}

"use client";

import { Camera } from "lucide-react";
import { SafeImage } from "@/components/ui/SafeImage";

export interface InstagramConfig {
  handle: string;
  profileUrl: string;
  tiles: string[];
}

export function InstagramStrip({ config }: { config?: Partial<InstagramConfig> }) {
  const ig = config;
  const tiles = ig?.tiles?.filter(Boolean).slice(0, 5) ?? [];
  if (tiles.length === 0) return null;
  const profileUrl = ig?.profileUrl && /^https:\/\//i.test(ig.profileUrl) ? ig.profileUrl : null;
  if (!profileUrl) return null;

  return (
    <section className="bg-[var(--cream)] px-6 py-24">
      <div className="mx-auto max-w-7xl">
        <div className="text-center">
          <a
            href={profileUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.25em] text-[var(--maroon)] hover:text-[var(--hot-pink)]"
          >
            <Camera className="h-4 w-4" /> {ig?.handle ?? ""}
          </a>
        </div>

        <div className="mt-10 grid grid-cols-2 gap-4 sm:grid-cols-5">
          {tiles.map((src, i) => (
            <a
              key={src + i}
              href={profileUrl}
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

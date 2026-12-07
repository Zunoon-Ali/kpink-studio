"use client";

import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { STORIES } from "@/data/stories";
import { SafeImage } from "@/components/ui/SafeImage";

export function StoriesSection() {
  return (
    <section className="bg-[var(--blush-pink)]/35 px-6 py-24">
      <div className="mx-auto max-w-7xl">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.25em] text-[var(--gold)]">
              Studio Journal
            </p>
            <h2 className="mt-2 font-display text-4xl font-medium text-[var(--maroon)] sm:text-5xl">
              Stories of <span className="italic text-[var(--rose-pink)]">petals &amp; ribbons.</span>
            </h2>
          </div>
          <Link
            href="/blog"
            className="text-sm font-medium text-[var(--maroon)] underline decoration-[var(--gold)] underline-offset-4"
          >
            Read all stories →
          </Link>
        </div>

        <div className="mt-12 grid gap-8 md:grid-cols-3">
          {STORIES.map((story) => (
            <Link
              key={story.slug}
              href={`/blog/${story.slug}`}
              data-cursor="Read"
              className="group block overflow-hidden rounded-3xl border border-[var(--gold)]/30 bg-[var(--cream)] p-4 transition-transform duration-300 hover:-translate-y-1.5"
            >
              <div className="relative aspect-[4/3] overflow-hidden rounded-2xl">
                <SafeImage
                  src={story.image}
                  alt={story.title}
                  fill
                  className="object-cover transition-transform duration-500 group-hover:scale-105"
                />
              </div>
              <div className="mt-4 flex items-center justify-between text-[11px] font-medium uppercase tracking-widest text-[var(--gold)]">
                <span>{story.readTime}</span>
                <ArrowUpRight className="h-4 w-4 text-[var(--maroon)]" />
              </div>
              <h3 className="mt-2 font-display text-xl font-medium text-[var(--maroon)] group-hover:text-[var(--hot-pink)]">
                {story.title}
              </h3>
              <p className="mt-1.5 text-sm text-[var(--dark-brown)]/75">
                {story.excerpt}
              </p>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}

"use client";

import Link from "next/link";
import { ArrowUpRight, Flower2 } from "lucide-react";
import { SafeImage } from "@/components/ui/SafeImage";

export interface StoryCard {
  slug: string;
  title: string;
  excerpt: string;
  image?: string | null;
  category?: string | null;
}

export function StoriesSection({ posts, content }: { posts: StoryCard[]; content?: { eyebrow?: string; title?: string; ctaLabel?: string; ctaHref?: string } }) {
  if (posts.length === 0) return null;

  return (
    <section className="bg-[var(--blush-pink)]/35 px-6 py-24">
      <div className="mx-auto max-w-7xl">
        <div className="flex flex-wrap items-end justify-between gap-4">
          {(content?.eyebrow || content?.title) && <div>
            {content.eyebrow && <p className="text-xs font-semibold uppercase tracking-[0.25em] text-[var(--gold)]">{content.eyebrow}</p>}
            {content.title && <h2 className="mt-2 font-display text-4xl font-medium text-[var(--maroon)] sm:text-5xl">{content.title}</h2>}
          </div>}
          {content?.ctaLabel && content.ctaHref && <Link
            href={content.ctaHref}
            className="text-sm font-medium text-[var(--maroon)] underline decoration-[var(--gold)] underline-offset-4"
          >
            {content.ctaLabel}
          </Link>}
        </div>

        <div className="mt-12 grid gap-8 md:grid-cols-3">
          {posts.slice(0, 3).map((story) => (
            <Link
              key={story.slug}
              href={`/blog/${story.slug}`}
              data-cursor="Read"
              className="group block overflow-hidden rounded-3xl border border-[var(--gold)]/30 bg-[var(--cream)] p-4 transition-transform duration-300 hover:-translate-y-1.5"
            >
              <div className="relative aspect-[4/3] overflow-hidden rounded-2xl bg-[radial-gradient(ellipse_at_top,_var(--blush-pink),_var(--cream)_70%)]">
                {story.image ? (
                  <SafeImage
                    src={story.image}
                    alt={story.title}
                    fill
                    className="object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                ) : <div className="flex h-full flex-col items-center justify-center gap-3 text-[var(--maroon)]"><Flower2 className="h-9 w-9" strokeWidth={1.25}/><span className="text-[10px] font-semibold uppercase tracking-[0.2em]">KPink Journal</span></div>}
              </div>
              <div className="mt-4 flex items-center justify-between text-[11px] font-medium uppercase tracking-widest text-[var(--gold)]">
                <span>{story.category || ""}</span>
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

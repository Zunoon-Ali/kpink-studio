import Link from "next/link";
import Image from "next/image";
import { Suspense } from "react";
import type { Metadata } from "next";
import { ArrowUpRight, Flower2 } from "lucide-react";
import { io } from "next/cache";
import { prisma } from "@/lib/db/prisma";
import { RouteFallback } from "@/components/RouteFallback";
import { ScrollReveal } from "@/components/ui/ScrollReveal";

export const instant = false;
export const metadata: Metadata = {
  title: "Studio Journal",
  description: "Notes on handmade gifting, small rituals, flowers and the stories behind thoughtful keepsakes.",
  alternates: { canonical: "/blog" },
};

export default function BlogPage() {
  return (
    <Suspense fallback={<RouteFallback />}>
      <BlogContent />
    </Suspense>
  );
}

async function BlogContent() {
  await io();
  const posts = await prisma.blogPost
    .findMany({
      where: { isPublished: true },
      orderBy: { publishedAt: "desc" },
    });

  return (
    <div className="mx-auto max-w-6xl px-4 py-14 sm:px-6 lg:px-8">
      <div className="text-center">
        <span className="text-xs font-semibold uppercase tracking-[0.2em] text-[var(--kp-accent)]">
          Journal &amp; Guides
        </span>
        <h1 className="mt-2 font-serif-display text-4xl font-semibold">
          Gifting Guides &amp; Stories
        </h1>
      </div>

      {posts.length === 0 ? (
        <p className="mt-10 text-center text-sm text-[var(--kp-text)]/70">
          Articles will appear here once published from the Admin Dashboard.
        </p>
      ) : (
        <div className="journal-grid mt-10">
          {posts.map((post, index) => (
            <ScrollReveal key={post.id} delay={(index % 3) * 70} className="h-full min-w-0">
              <Link
                href={`/blog/${post.slug}`}
                className="journal-card group rounded-3xl border border-[var(--kp-soft-pink)] bg-white p-4 shadow-sm transition-all hover:-translate-y-1 hover:shadow-md sm:p-5"
              >
                <div className="journal-card-image">
                  {post.coverImageUrl ? <Image src={post.coverImageUrl} alt={post.title} fill sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw" unoptimized={post.coverImageUrl.startsWith("http://") || post.coverImageUrl.startsWith("https://")} /> : <div className="flex h-full w-full flex-col items-center justify-center gap-2 bg-[radial-gradient(ellipse_at_top,_var(--blush-pink),_var(--cream)_70%)] text-[var(--maroon)]"><Flower2 size={32} strokeWidth={1.3} /><span className="text-[10px] font-semibold uppercase tracking-[0.2em]">KPink Journal</span></div>}
                </div>
                <div className="mt-5 flex min-w-0 items-center justify-between gap-3">
                  <span className="min-w-0 truncate text-[11px] font-semibold uppercase tracking-widest text-[var(--kp-accent)]">{post.category}</span>
                  <ArrowUpRight size={17} className="shrink-0 text-[var(--kp-accent)] transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" aria-hidden="true" />
                </div>
                <h2 className="mt-2 break-words font-serif-display text-xl font-semibold leading-snug text-[var(--kp-text)]">{post.title}</h2>
                <p className="mt-2 line-clamp-3 break-words text-sm leading-6 text-[var(--kp-text)]/75">{post.excerpt}</p>
                {post.publishedAt && <time className="mt-4 block text-[11px] uppercase tracking-wider text-[var(--kp-text)]/55" dateTime={post.publishedAt.toISOString()}>{post.publishedAt.toLocaleDateString("en-PK", { year: "numeric", month: "long", day: "numeric" })}</time>}
              </Link>
            </ScrollReveal>
          ))}
        </div>
      )}
    </div>
  );
}

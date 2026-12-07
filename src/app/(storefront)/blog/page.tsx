import Link from "next/link";
import { Suspense } from "react";
import type { Metadata } from "next";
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
    })
    .catch(() => []);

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
            <ScrollReveal key={post.id} delay={(index % 3) * 70}>
              <Link
                href={`/blog/${post.slug}`}
                className="journal-card rounded-3xl border border-[var(--kp-soft-pink)] bg-white p-6 shadow-sm transition-all hover:-translate-y-1 hover:shadow-md"
              >
                <span className="text-[11px] font-semibold uppercase tracking-widest text-[var(--kp-accent)]">
                  {post.category}
                </span>
                <h2 className="mt-2 font-serif-display text-xl font-semibold">
                  {post.title}
                </h2>
                <p className="mt-2 line-clamp-3 text-sm text-[var(--kp-text)]/75">
                  {post.excerpt}
                </p>
              </Link>
            </ScrollReveal>
          ))}
        </div>
      )}
    </div>
  );
}

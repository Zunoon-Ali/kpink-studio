import { prisma } from "@/lib/db/prisma";

export const instant = false;

export default async function AdminBlogsPage() {
  const posts = await prisma.blogPost
    .findMany({ orderBy: { createdAt: "desc" } })
    .catch(() => []);

  return (
    <div className="mx-auto max-w-5xl">
      <p className="text-xs font-semibold uppercase tracking-[0.22em] text-[var(--gold)]">
        Studio Journal
      </p>
      <h1 className="mt-1 font-display text-3xl font-semibold text-[var(--maroon)]">
        Blogs &amp; Stories
      </h1>

      <div className="mt-8 rounded-3xl border border-[var(--gold)]/30 bg-white/90 p-6 shadow-sm">
        {posts.length === 0 ? (
          <p className="py-10 text-center text-sm text-[var(--dark-brown)]/65">
            No blog posts in database yet.
          </p>
        ) : (
          <div className="space-y-3">
            {posts.map((p) => (
              <div
                key={p.id}
                className="flex items-center justify-between rounded-2xl border border-[var(--gold)]/20 p-4"
              >
                <div>
                  <p className="font-display text-lg font-medium text-[var(--maroon)]">
                    {p.title}
                  </p>
                  <p className="text-xs text-[var(--dark-brown)]/65">
                    {p.category} · /{p.slug}
                  </p>
                </div>
                <span className="rounded-full bg-[var(--blush-pink)]/60 px-3 py-1 text-xs font-medium text-[var(--maroon)]">
                  {p.isPublished ? "Published" : "Draft"}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

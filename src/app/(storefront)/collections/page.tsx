import Link from "next/link";
import { Suspense } from "react";
import { io } from "next/cache";
import { prisma } from "@/lib/db/prisma";
import { RouteFallback } from "@/components/RouteFallback";

export const instant = false;

export default function CollectionsPage() {
  return (
    <Suspense fallback={<RouteFallback />}>
      <CollectionsContent />
    </Suspense>
  );
}

async function CollectionsContent() {
  await io();
  const collections = await prisma.collection
    .findMany({
      where: { isActive: true },
      orderBy: { sortOrder: "asc" },
      include: { _count: { select: { products: true } } },
    })
    .catch(() => []);

  return (
    <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
      <div className="text-center">
        <span className="text-xs font-semibold uppercase tracking-[0.2em] text-[var(--kp-accent)]">
          Curated
        </span>
        <h1 className="mt-2 font-serif-display text-4xl font-semibold">
          Our Collections
        </h1>
      </div>

      {collections.length === 0 ? (
        <p className="mt-10 text-center text-sm text-[var(--kp-text)]/70">
          Collections will appear here once added from the Admin Dashboard.
        </p>
      ) : (
        <div className="mt-10 grid gap-6 md:grid-cols-3">
          {collections.map((c) => (
            <Link
              key={c.id}
              href={`/collections/${c.slug}`}
              className="rounded-3xl border border-[var(--kp-soft-pink)] bg-white p-6 shadow-sm transition-all hover:-translate-y-1 hover:shadow-md"
            >
              <h2 className="font-serif-display text-2xl font-semibold">
                {c.name}
              </h2>
              {c.description && (
                <p className="mt-2 text-sm text-[var(--kp-text)]/75">
                  {c.description}
                </p>
              )}
              <p className="mt-4 text-xs font-medium text-[var(--kp-accent)]">
                {c._count.products} items →
              </p>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}

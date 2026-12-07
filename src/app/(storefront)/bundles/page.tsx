import { Suspense } from "react";
import { io } from "next/cache";
import { prisma } from "@/lib/db/prisma";
import { RouteFallback } from "@/components/RouteFallback";

export const instant = false;

export default function BundlesPage() {
  return (
    <Suspense fallback={<RouteFallback />}>
      <BundlesContent />
    </Suspense>
  );
}

async function BundlesContent() {
  await io();
  const bundles = await prisma.bundle
    .findMany({
      where: { isActive: true },
      include: { items: { include: { product: true } } },
    })
    .catch(() => []);

  return (
    <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
      <div className="text-center">
        <span className="text-xs font-semibold uppercase tracking-[0.2em] text-[var(--kp-accent)]">
          Curated Sets
        </span>
        <h1 className="mt-2 font-serif-display text-4xl font-semibold">
          Gift Bundles
        </h1>
      </div>

      {bundles.length === 0 ? (
        <p className="mt-10 text-center text-sm text-[var(--kp-text)]/70">
          Gift bundles will appear here once created in the Admin Dashboard.
        </p>
      ) : (
        <div className="mt-10 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {bundles.map((b) => (
            <div
              key={b.id}
              className="rounded-3xl border border-[var(--kp-soft-pink)] bg-white p-6 shadow-sm"
            >
              <h2 className="font-serif-display text-2xl font-semibold">
                {b.title}
              </h2>
              <p className="mt-2 text-sm text-[var(--kp-text)]/75">
                {b.description}
              </p>
              <ul className="mt-4 space-y-1 text-xs text-[var(--kp-text)]/70">
                {b.items.map((item) => (
                  <li key={item.id}>
                    • {item.quantity}x {item.product.title}
                  </li>
                ))}
              </ul>
              <p className="mt-5 text-lg font-semibold text-[var(--kp-accent)]">
                PKR {Number(b.bundlePrice).toLocaleString()}
              </p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

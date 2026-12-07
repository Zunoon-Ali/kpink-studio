import { Suspense } from "react";
import type { Metadata } from "next";
import { io } from "next/cache";
import { prisma } from "@/lib/db/prisma";
import { RouteFallback } from "@/components/RouteFallback";
import { ScrollReveal } from "@/components/ui/ScrollReveal";

export const instant = false;
export const metadata: Metadata = {
  title: "Gift Bundles",
  description: "Explore carefully paired handmade gifts and ready-to-give bundles from K Pink Studio.",
  alternates: { canonical: "/bundles" },
};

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
        <div className="bundle-grid mt-10">
          {bundles.map((bundle, index) => (
            <ScrollReveal key={bundle.id} delay={(index % 3) * 70}>
              <article className="bundle-card rounded-3xl border border-[var(--kp-soft-pink)] bg-white p-6 shadow-sm">
                <p className="eyebrow">A gift, already thought through</p>
                <h2 className="font-serif-display text-2xl font-semibold">
                  {bundle.title}
                </h2>
                <p className="mt-2 text-sm text-[var(--kp-text)]/75">
                  {bundle.description}
                </p>
                <ul className="mt-4 space-y-1 text-xs text-[var(--kp-text)]/70">
                  {bundle.items.map((item) => (
                    <li key={item.id}>
                      {item.quantity} × {item.product.title}
                    </li>
                  ))}
                </ul>
                <p className="mt-5 text-lg font-semibold text-[var(--kp-accent)]">
                  PKR {Number(bundle.bundlePrice).toLocaleString("en-PK")}
                </p>
              </article>
            </ScrollReveal>
          ))}
        </div>
      )}
    </div>
  );
}

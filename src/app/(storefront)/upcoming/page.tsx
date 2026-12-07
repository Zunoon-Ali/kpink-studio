import { Suspense } from "react";
import type { Metadata } from "next";
import { io } from "next/cache";
import { productService } from "@/services/product.service";
import { ProductCard } from "@/components/products/ProductCard";
import { RouteFallback } from "@/components/RouteFallback";
import { ScrollReveal } from "@/components/ui/ScrollReveal";

export const instant = false;
export const metadata: Metadata = {
  title: "Coming Soon",
  description: "A first look at the new handmade flowers and keepsakes taking shape at K Pink Studio.",
  alternates: { canonical: "/upcoming" },
};

export default function UpcomingPage() {
  return (
    <Suspense fallback={<RouteFallback />}>
      <UpcomingContent />
    </Suspense>
  );
}

async function UpcomingContent() {
  await io();
  const [concepts, comingSoon] = await Promise.all([
    productService.listPublic({ status: "CONCEPT" }),
    productService.listPublic({ status: "COMING_SOON" }),
  ]);
  const items = [...comingSoon, ...concepts];

  return (
    <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
      <div className="text-center">
        <span className="text-xs font-semibold uppercase tracking-[0.2em] text-[var(--kp-accent)]">
          Sneak Peek
        </span>
        <h1 className="mt-2 font-serif-display text-4xl font-semibold">
          Upcoming &amp; Concept Creations
        </h1>
      </div>

      {items.length === 0 ? (
        <p className="mt-10 text-center text-sm text-[var(--kp-text)]/70">
          Upcoming concepts will appear here soon.
        </p>
      ) : (
        <div className="product-grid mt-10">
          {items.map((p, index) => (
            <ScrollReveal key={p.id} delay={(index % 3) * 70}>
              <ProductCard
                slug={p.slug}
                title={p.title}
                shortDescription={p.shortDescription}
                basePrice={Number(p.basePrice)}
                salePrice={p.salePrice ? Number(p.salePrice) : null}
                status={p.status}
                categoryName={p.category?.name}
                imageUrl={p.images?.[0]?.url}
              />
            </ScrollReveal>
          ))}
        </div>
      )}
    </div>
  );
}

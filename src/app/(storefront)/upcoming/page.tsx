import { Suspense } from "react";
import type { Metadata } from "next";
import { io } from "next/cache";
import { productService } from "@/services/product.service";
import { getSection } from "@/lib/cms";
import { ProductCard } from "@/components/products/ProductCard";
import { RouteFallback } from "@/components/RouteFallback";
import { ScrollReveal } from "@/components/ui/ScrollReveal";

export const instant = false;
export async function generateMetadata(): Promise<Metadata> {
  await io();
  const section = await getSection("upcoming", "upcoming-intro");
  const config = section?.config && typeof section.config === "object" ? section.config as Record<string, unknown> : {};
  const title = typeof config.title === "string" ? config.title : undefined;
  const description = typeof config.subtitle === "string" ? config.subtitle : undefined;
  return { title, description, alternates: { canonical: "/upcoming" } };
}

export default function UpcomingPage() {
  return (
    <Suspense fallback={<RouteFallback />}>
      <UpcomingContent />
    </Suspense>
  );
}

async function UpcomingContent() {
  await io();
  const [published, intro] = await Promise.all([
    productService.listPublic({ status: "PUBLISHED" }),
    getSection("upcoming", "upcoming-intro"),
  ]);
  const items = published.filter((product) => product.isNewArrival);
  const copy = intro?.config && typeof intro.config === "object" ? intro.config as Record<string, unknown> : {};

  return (
    <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
      <div className="text-center">
        {typeof copy.eyebrow === "string" && <span className="text-xs font-semibold uppercase tracking-[0.2em] text-[var(--kp-accent)]">{copy.eyebrow}</span>}
        {typeof copy.title === "string" && <h1 className="mt-2 font-serif-display text-4xl font-semibold">{copy.title}</h1>}
        {typeof copy.subtitle === "string" && <p className="mt-3 text-sm text-[var(--kp-text)]/70">{copy.subtitle}</p>}
      </div>

      {items.length === 0 ? (
        <p className="mt-10 text-center text-sm text-[var(--kp-text)]/70">
          No new arrivals have been published yet.
        </p>
      ) : (
        <div className="product-grid mt-10">
          {items.map((p, index) => (
            <ScrollReveal key={p.id} delay={(index % 3) * 70}>
              <ProductCard
                slug={p.slug}
                title={p.title}
                shortDescription={p.shortDescription}
                basePrice={p.basePrice == null ? null : Number(p.basePrice)}
                salePrice={p.salePrice ? Number(p.salePrice) : null}
                status={p.status}
                categoryName={p.category?.name}
                brandName={p.brand?.name}
                imageFilters={p.images[0]}
                imageUrl={p.images?.[0]?.url}
              />
            </ScrollReveal>
          ))}
        </div>
      )}
    </div>
  );
}

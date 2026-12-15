"use client";

import { useLayoutEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { ProductCard } from "@/components/products/ProductCard";
import { MagneticButton } from "@/components/ui/MagneticButton";

gsap.registerPlugin(ScrollTrigger);

export interface DbProductCard {
  id: string;
  slug: string;
  title: string;
  shortDescription?: string | null;
  basePrice: number | null;
  salePrice?: number | null;
  status: string;
  categoryName?: string | null;
  brandName?: string | null;
  imageFilters?: { brightness: number; contrast: number; saturation: number };
  imageUrl?: string | null;
}

export function DiscoverGrid({ products, content }: { products: DbProductCard[]; content?: { eyebrow?: string; title?: string; ctaLabel?: string; ctaHref?: string } }) {
  const gridRef = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    const ctx = gsap.context(() => {
      const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      if (reduced || !gridRef.current) return;

      gsap.from(".discover-card", {
        y: 40,
        opacity: 0,
        duration: 0.75,
        stagger: 0.08,
        ease: "power3.out",
        scrollTrigger: {
          trigger: gridRef.current,
          start: "top 80%",
          once: true,
        },
      });
    }, gridRef);

    return () => ctx.revert();
  }, []);

  return (
    <section className="bg-[var(--cream)] px-6 py-24">
      <div className="mx-auto max-w-7xl">
        <div className="flex flex-wrap items-end justify-between gap-4">
          {(content?.eyebrow || content?.title) && <div>
            {content.eyebrow && <p className="text-xs font-semibold uppercase tracking-[0.25em] text-[var(--gold)]">{content.eyebrow}</p>}
            {content.title && <h2 className="mt-2 font-display text-4xl font-medium text-[var(--maroon)] sm:text-5xl">{content.title}</h2>}
          </div>}
          {content?.ctaLabel && content.ctaHref && <MagneticButton href={content.ctaHref} variant="secondary" className="kp-discover-cta">{content.ctaLabel}</MagneticButton>}
        </div>

        {products.length === 0 ? (
          <div className="mt-12 rounded-3xl border border-dashed border-[var(--gold)]/40 bg-white/60 p-12 text-center text-sm text-[var(--dark-brown)]/70">
            No published products yet.
          </div>
        ) : (
          <div ref={gridRef} className="product-grid mt-12">
            {products.map((product) => (
              <div key={product.id} className="discover-card">
                <ProductCard
                  slug={product.slug}
                  title={product.title}
                  shortDescription={product.shortDescription}
                  basePrice={product.basePrice}
                  salePrice={product.salePrice}
                  status={product.status}
                  categoryName={product.categoryName}
                  brandName={product.brandName}
                  imageFilters={product.imageFilters}
                  imageUrl={product.imageUrl}
                />
              </div>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}

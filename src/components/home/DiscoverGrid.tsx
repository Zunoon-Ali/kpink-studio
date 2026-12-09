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
  basePrice: number;
  salePrice?: number | null;
  status: string;
  categoryName?: string | null;
  imageUrl?: string | null;
}

export function DiscoverGrid({ products }: { products: DbProductCard[] }) {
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
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.25em] text-[var(--gold)]">
              Discover Your Style
            </p>
            <h2 className="mt-2 font-display text-4xl font-medium text-[var(--maroon)] sm:text-5xl">
              Fresh from the <span className="italic text-[var(--rose-pink)]">studio table.</span>
            </h2>
          </div>
          <MagneticButton href="/products" variant="secondary">
            Shop every piece
          </MagneticButton>
        </div>

        {products.length === 0 ? (
          <div className="mt-12 rounded-3xl border border-dashed border-[var(--gold)]/40 bg-white/60 p-12 text-center text-sm text-[var(--dark-brown)]/70">
            No published products yet. Add products from the Admin Dashboard.
          </div>
        ) : (
          <div ref={gridRef} className="mt-12 grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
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

"use client";

import { useState } from "react";
import { ProductCard } from "@/components/products/ProductCard";
import type { DbProductCard } from "@/components/home/DiscoverGrid";

export function GiftFinderSection({ products, categories, content }: { products: DbProductCard[]; categories: Array<{ name: string; slug: string }>; content?: { eyebrow?: string; title?: string; allLabel?: string } }) {
  const [selected, setSelected] = useState("");

  const filtered =
    !selected
      ? products.slice(0, 4)
      : products
          .filter((p) => p.categoryName === categories.find((c) => c.slug === selected)?.name)
          .slice(0, 4);

  if (products.length === 0 || categories.length === 0) return null;

  return (
    <section id="find-your-feeling" className="bg-[var(--blush-pink)]/55 px-6 py-24">
      <div className="mx-auto max-w-7xl">
        {(content?.eyebrow || content?.title) && <div className="text-center">
          {content.eyebrow && <p className="text-xs font-semibold uppercase tracking-[0.25em] text-[var(--maroon)]/75">{content.eyebrow}</p>}
          {content.title && <h2 className="mt-3 font-display text-3xl font-medium text-[var(--maroon)] sm:text-5xl">{content.title}</h2>}
        </div>}

        <div className="mt-8 flex flex-wrap justify-center gap-2.5">
          {[{ name: content?.allLabel || "", slug: "" }, ...categories].filter((occ) => occ.name).map((occ) => (
            <button
              key={occ.slug}
              type="button"
              onClick={() => setSelected(occ.slug)}
              className={`rounded-full px-5 py-2 text-xs font-medium transition-all ${
                selected === occ.slug
                  ? "bg-[var(--maroon)] text-[var(--cream)] shadow-md"
                  : "border border-[var(--gold)]/40 bg-[var(--cream)] text-[var(--maroon)] hover:bg-[var(--rose-pink)] hover:text-white"
              }`}
            >
              {occ.name}
            </button>
          ))}
        </div>

        <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {filtered.map((product) => (
            <ProductCard
              key={product.id}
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
          ))}
        </div>
      </div>
    </section>
  );
}

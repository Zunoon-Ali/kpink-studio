"use client";

import { useRef } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { ProductCard } from "@/components/products/ProductCard";

type RelatedProduct = { slug: string; title: string; shortDescription: string | null; basePrice: number | null; salePrice: number | null; status: string; categoryName: string | null; brandName: string | null; imageUrl: string | null; imageFilters?: { brightness: number; contrast: number; saturation: number } };

export function RelatedProductsCarousel({ products, title }: { products: RelatedProduct[]; title: string }) {
  const track = useRef<HTMLDivElement>(null);
  if (!products.length) return null;
  return <section className="mt-16 border-t border-[var(--kp-soft-pink)] pt-10">
    <div className="mb-5 flex items-end justify-between gap-3"><div><p className="text-xs font-semibold uppercase tracking-[.18em] text-[var(--kp-accent)]">Made in the same spirit</p><h2 className="mt-1 font-serif-display text-2xl font-semibold sm:text-3xl">{title}</h2></div><div className="flex gap-2"><button type="button" aria-label="Previous products" onClick={() => track.current?.scrollBy({ left: -320, behavior: "smooth" })} className="rounded-full border border-[var(--kp-soft-pink)] p-2"><ChevronLeft size={18}/></button><button type="button" aria-label="Next products" onClick={() => track.current?.scrollBy({ left: 320, behavior: "smooth" })} className="rounded-full border border-[var(--kp-soft-pink)] p-2"><ChevronRight size={18}/></button></div></div>
    <div ref={track} className="grid auto-cols-[78%] grid-flow-col gap-4 overflow-x-auto scroll-smooth pb-4 snap-x snap-mandatory sm:auto-cols-[42%] lg:auto-cols-[24%]">{products.map((product) => <div key={product.slug} className="snap-start"><ProductCard {...product}/></div>)}</div>
  </section>;
}

"use client";

import Link from "next/link";
import { Heart, ShoppingBag } from "lucide-react";
import { useState } from "react";
import type { LocalProduct } from "@/data/products";
import { useCartStore } from "@/store/cartStore";
import { SafeImage } from "@/components/ui/SafeImage";

export function ProductCard({ product }: { product: LocalProduct }) {
  const addItem = useCartStore((s) => s.addItem);
  const [liked, setLiked] = useState(false);

  return (
    <article
      data-cursor="View"
      className="group relative flex flex-col"
    >
      <div className="relative aspect-[4/5] w-full overflow-hidden arch-mask border border-[var(--gold)]/30 bg-[var(--blush-pink)]/25">
        <Link href={`/products/${product.slug}`} className="block h-full w-full">
          <SafeImage
            src={product.image}
            alt={product.title}
            fill
            className="object-cover transition-all duration-700 group-hover:scale-105 group-hover:opacity-0"
          />
          <SafeImage
            src={product.hoverImage}
            alt={`${product.title} alternate view`}
            fill
            className="object-cover opacity-0 transition-all duration-700 group-hover:scale-105 group-hover:opacity-100"
          />
        </Link>

        {product.badge && (
          <span className="absolute left-4 top-4 rounded-full border border-[var(--gold)]/50 bg-[var(--cream)]/95 px-3 py-1 text-[10px] font-semibold uppercase tracking-widest text-[var(--maroon)] backdrop-blur-sm">
            {product.badge}
          </span>
        )}

        <button
          type="button"
          onClick={() => setLiked((v) => !v)}
          aria-label={`Save ${product.title} to wishlist`}
          className="absolute right-4 top-4 flex h-9 w-9 items-center justify-center rounded-full bg-[var(--cream)]/90 text-[var(--maroon)] shadow-sm transition-transform hover:scale-110"
        >
          <Heart
            className={`h-4 w-4 transition-colors ${
              liked ? "fill-[var(--hot-pink)] text-[var(--hot-pink)]" : ""
            }`}
          />
        </button>

        <button
          type="button"
          data-cursor="Add"
          onClick={() =>
            addItem({
              productId: product.id,
              slug: product.slug,
              title: product.title,
              price: product.price,
              image: product.image,
              variant: product.sizes[0],
            })
          }
          className="absolute bottom-3 left-3 right-3 flex translate-y-3 items-center justify-center gap-2 rounded-full bg-[var(--maroon)] py-2.5 text-xs font-medium text-[var(--cream)] opacity-0 shadow-md transition-all duration-300 group-hover:translate-y-0 group-hover:opacity-100 hover:bg-[var(--burgundy)]"
        >
          <ShoppingBag className="h-3.5 w-3.5" />
          Add to bag
        </button>
      </div>

      <div className="mt-3.5 flex items-start justify-between gap-2 px-1">
        <div>
          <Link
            href={`/products/${product.slug}`}
            className="font-display text-lg font-medium text-[var(--maroon)] hover:text-[var(--hot-pink)] transition-colors"
          >
            {product.title}
          </Link>
          <p className="mt-0.5 text-xs text-[var(--dark-brown)]/70">
            {product.shortNote}
          </p>
        </div>
        <span className="shrink-0 text-sm font-semibold text-[var(--dark-brown)]">
          PKR {product.price.toLocaleString()}
        </span>
      </div>
    </article>
  );
}

"use client";

import { useState } from "react";
import { PRODUCTS } from "@/data/products";
import { ProductCard } from "@/components/ui/ProductCard";

const OCCASIONS = [
  "All",
  "For her",
  "For him",
  "Birthday",
  "Anniversary",
  "Thank you",
  "Just because",
  "Graduation",
  "Eid & festive",
];

export function GiftFinderSection() {
  const [selected, setSelected] = useState("All");

  const filtered =
    selected === "All"
      ? PRODUCTS.slice(0, 4)
      : PRODUCTS.filter((p) => p.occasions.includes(selected)).slice(0, 4);

  return (
    <section id="find-your-feeling" className="bg-[var(--blush-pink)]/55 px-6 py-24">
      <div className="mx-auto max-w-7xl">
        <div className="text-center">
          <p className="text-xs font-semibold uppercase tracking-[0.25em] text-[var(--maroon)]/75">
            Find Your Feeling
          </p>
          <h2 className="mt-3 font-display text-3xl font-medium text-[var(--maroon)] sm:text-5xl">
            Have someone in mind? Let&apos;s find their{" "}
            <span className="italic text-[var(--hot-pink)]">something special.</span>
          </h2>
        </div>

        <div className="mt-8 flex flex-wrap justify-center gap-2.5">
          {OCCASIONS.map((occ) => (
            <button
              key={occ}
              type="button"
              onClick={() => setSelected(occ)}
              className={`rounded-full px-5 py-2 text-xs font-medium transition-all ${
                selected === occ
                  ? "bg-[var(--maroon)] text-[var(--cream)] shadow-md"
                  : "border border-[var(--gold)]/40 bg-[var(--cream)] text-[var(--maroon)] hover:bg-[var(--rose-pink)] hover:text-white"
              }`}
            >
              {occ}
            </button>
          ))}
        </div>

        <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {filtered.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      </div>
    </section>
  );
}

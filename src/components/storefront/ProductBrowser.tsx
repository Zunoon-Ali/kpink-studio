"use client";

import { useMemo, useState } from "react";
import { Search, SlidersHorizontal } from "lucide-react";
import { ProductCard } from "@/components/products/ProductCard";
import { ScrollReveal } from "@/components/ui/ScrollReveal";

export interface BrowserProduct {
  id: string; slug: string; title: string; shortDescription: string | null;
  basePrice: number | null; salePrice: number | null; status: string;
  categoryName: string | null; brandName: string | null; imageUrl: string | null;
  collectionName?: string | null;
  imageFilters?: { brightness?: number; contrast?: number; saturation?: number };
}

export function ProductBrowser({ products }: { products: BrowserProduct[] }) {
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("");
  const [sort, setSort] = useState("featured");
  const categories = useMemo(() => [...new Set(products.map((product) => product.categoryName).filter((name): name is string => Boolean(name)))].sort((a, b) => a.localeCompare(b)), [products]);
  const collections = useMemo(() => [...new Set(products.map((product) => product.collectionName).filter((name): name is string => Boolean(name)))].sort((a, b) => a.localeCompare(b)), [products]);
  const [collection, setCollection] = useState("");
  const visible = useMemo(() => {
    const normalized = query.trim().toLocaleLowerCase();
    const result = products.filter((product) => (!category || product.categoryName === category) && (!collection || product.collectionName === collection) && (!normalized || `${product.title} ${product.shortDescription ?? ""} ${product.categoryName ?? ""} ${product.collectionName ?? ""} ${product.brandName ?? ""}`.toLocaleLowerCase().includes(normalized)));
    const priceOf = (product: BrowserProduct) => product.salePrice ?? product.basePrice ?? Number.POSITIVE_INFINITY;
    if (sort === "price-low") result.sort((a, b) => priceOf(a) - priceOf(b));
    if (sort === "price-high") result.sort((a, b) => priceOf(b) - priceOf(a));
    return result;
  }, [products, category, collection, query, sort]);

  return <>
    <div className="catalog-filters" role="search">
      <label className="catalog-search"><Search size={17} aria-hidden="true"/><span className="sr-only">Search this collection</span><input type="search" value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search this collection…" maxLength={120}/></label>
      <label className="catalog-select"><SlidersHorizontal size={16} aria-hidden="true"/><span className="sr-only">Filter by category</span><select value={category} onChange={(event) => setCategory(event.target.value)}><option value="">All categories</option>{categories.map((name) => <option key={name} value={name}>{name}</option>)}</select></label>
      {collections.length > 1 && <label className="catalog-select"><span className="sr-only">Filter by collection</span><select value={collection} onChange={(event) => setCollection(event.target.value)}><option value="">All collections</option>{collections.map((name) => <option key={name} value={name}>{name}</option>)}</select></label>}
      <label className="catalog-select"><span className="sr-only">Sort products</span><select value={sort} onChange={(event) => setSort(event.target.value)}><option value="featured">Featured</option><option value="price-low">Price: low to high</option><option value="price-high">Price: high to low</option></select></label>
      <p className="self-center text-xs text-[var(--kp-text)]/65">{visible.length} {visible.length === 1 ? "piece" : "pieces"}</p>
    </div>
    <div className="product-grid mt-6" aria-live="polite">
      {visible.map((product, index) => <ScrollReveal key={product.id} delay={(index % 4) * 45}><ProductCard slug={product.slug} title={product.title} shortDescription={product.shortDescription} basePrice={product.basePrice} salePrice={product.salePrice} status={product.status} categoryName={product.categoryName} brandName={product.brandName} imageUrl={product.imageUrl} imageFilters={product.imageFilters}/></ScrollReveal>) }
    </div>
    {visible.length === 0 && <p className="mt-8 rounded-2xl border border-[var(--kp-soft-pink)] bg-white/80 p-6 text-center text-sm text-[var(--kp-text)]/70">No pieces match those filters. Try another category or search.</p>}
  </>;
}

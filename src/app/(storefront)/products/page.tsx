import { Suspense } from "react";
import type { Metadata } from "next";
import { io } from "next/cache";
import Link from "next/link";
import { Search, SlidersHorizontal } from "lucide-react";
import { productService } from "@/services/product.service";
import { prisma } from "@/lib/db/prisma";
import { ProductCard } from "@/components/products/ProductCard";
import { RouteFallback } from "@/components/RouteFallback";
import { ScrollReveal } from "@/components/ui/ScrollReveal";

export const instant = false;
export const metadata: Metadata = {
  title: "Shop Handmade Gifts",
  description: "Shop handmade floral gifts, crochet keepsakes and thoughtful surprises from K Pink Studio in Karachi, Pakistan.",
  alternates: { canonical: "/products" },
};

type SearchValue = string | string[] | undefined;
type ProductsPageProps = {
  searchParams: Promise<{ q?: SearchValue; category?: SearchValue; collection?: SearchValue; brand?: SearchValue; sort?: SearchValue; page?: SearchValue }>;
};

const single = (value: SearchValue) => Array.isArray(value) ? value[0] : value;

export default function ProductsPage(props: ProductsPageProps) {
  return <Suspense fallback={<RouteFallback />}><ProductsPageContent {...props} /></Suspense>;
}

async function ProductsPageContent({ searchParams }: ProductsPageProps) {
  await io();
  const params = await searchParams;
  const q = (single(params.q) ?? "").trim().slice(0, 120);
  const category = single(params.category) ?? "";
  const collection = single(params.collection) ?? "";
  const brand = single(params.brand) ?? "";
  const sort = ["price-low", "price-high"].includes(single(params.sort) ?? "")
    ? single(params.sort) as "price-low" | "price-high"
    : "newest";
  const requestedPage = Number.parseInt(single(params.page) ?? "1", 10);
  const page = Number.isFinite(requestedPage) && requestedPage > 0 ? Math.min(requestedPage, 10000) : 1;
  const [{ products, total, pageSize }, categories, collections, brands] = await Promise.all([
    productService.listPublicPage({ search: q, categorySlug: category, collectionSlug: collection, brandSlug: brand, sort, page, pageSize: 12 }),
    prisma.category.findMany({ where: { isActive: true }, orderBy: { sortOrder: "asc" }, select: { name: true, slug: true } }),
    prisma.collection.findMany({ where: { isActive: true }, orderBy: { sortOrder: "asc" }, select: { name: true, slug: true } }),
    prisma.brand.findMany({ where: { isActive: true }, orderBy: { sortOrder: "asc" }, select: { name: true, slug: true } }),
  ]);
  const pages = Math.max(Math.ceil(total / pageSize), 1);
  const currentPage = Math.min(page, pages);
  const hrefForPage = (nextPage: number) => {
    const next = new URLSearchParams();
    if (q) next.set("q", q);
    if (category) next.set("category", category);
    if (collection) next.set("collection", collection);
    if (brand) next.set("brand", brand);
    if (sort !== "newest") next.set("sort", sort);
    next.set("page", String(nextPage));
    return `/products?${next.toString()}`;
  };

  return (
    <div className="catalog-page">
      <section className="catalog-intro">
        <p className="eyebrow">Thoughtfully made, ready to gift</p>
        <h1>Little things.<br /><em>Big feelings.</em></h1>
        <p>Handmade keepsakes, flowers and gifts for the people who make your days.</p>
      </section>

      <section className="catalog-content" aria-label="Product catalogue">
        <div className="catalog-heading">
          <div>
            <p className="eyebrow">The collection</p>
            <h2>Find your something special</h2>
          </div>
          <p className="catalog-count">{total} {total === 1 ? "piece" : "pieces"}</p>
        </div>

        <form action="/products" method="GET" className="catalog-filters">
          <label className="catalog-search">
            <Search size={18} aria-hidden="true" />
            <span className="sr-only">Search products</span>
            <input type="search" name="q" defaultValue={q} placeholder="Search flowers, crochet, gifts…" maxLength={120} />
          </label>
          <label className="catalog-select">
            <SlidersHorizontal size={16} aria-hidden="true" />
            <span className="sr-only">Choose category</span>
            <select name="category" defaultValue={category}>
              <option value="">Every category</option>
              {categories.map((item) => <option value={item.slug} key={item.slug}>{item.name}</option>)}
            </select>
          </label>
          <label className="catalog-select"><span className="sr-only">Choose collection</span><select name="collection" defaultValue={collection}><option value="">Every collection</option>{collections.map((item) => <option value={item.slug} key={item.slug}>{item.name}</option>)}</select></label>
          <label className="catalog-select"><span className="sr-only">Choose brand</span><select name="brand" defaultValue={brand}><option value="">Every maker</option>{brands.map((item) => <option value={item.slug} key={item.slug}>{item.name}</option>)}</select></label>
          <label className="catalog-select">
            <span className="sr-only">Sort products</span>
            <select name="sort" defaultValue={sort}>
              <option value="newest">Featured &amp; newest</option>
              <option value="price-low">Price: low to high</option>
              <option value="price-high">Price: high to low</option>
            </select>
          </label>
          <button className="catalog-submit" type="submit">Show pieces</button>
        </form>

        {(q || category || collection || brand) && <p className="catalog-query">Filtered catalog{q && <> for <strong>“{q}”</strong></>} <Link href="/products">Clear filters</Link></p>}

        {products.length === 0 ? (
          <div className="catalog-empty">
            <p className="eyebrow">A little quiet here</p>
            <h3>No pieces found just yet.</h3>
            <p>Try another search or browse all of our handmade collection.</p>
            <Link href="/products" className="button button-dark">Browse everything</Link>
          </div>
        ) : (
          <>
            <div className="product-grid">
              {products.map((product, index) => (
                <ScrollReveal key={product.id} delay={(index % 3) * 70}>
                  <ProductCard
                    slug={product.slug}
                    title={product.title}
                    shortDescription={product.shortDescription}
                    basePrice={Number(product.basePrice)}
                    salePrice={product.salePrice ? Number(product.salePrice) : null}
                    status={product.status}
                    categoryName={product.category?.name}
                    brandName={product.brand?.name}
                    imageFilters={product.images[0]}
                    imageUrl={product.images?.[0]?.url}
                  />
                </ScrollReveal>
              ))}
            </div>
            {pages > 1 && (
              <nav className="pagination" aria-label="Product pages">
                {currentPage > 1 ? <Link href={hrefForPage(currentPage - 1)} rel="prev">← Previous</Link> : <span aria-disabled="true">← Previous</span>}
                <span>Page {currentPage} of {pages}</span>
                {currentPage < pages ? <Link href={hrefForPage(currentPage + 1)} rel="next">Next →</Link> : <span aria-disabled="true">Next →</span>}
              </nav>
            )}
          </>
        )}
      </section>
    </div>
  );
}

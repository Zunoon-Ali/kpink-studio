import { Suspense } from "react";
import type { Metadata } from "next";
import { io } from "next/cache";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/db/prisma";
import { productService } from "@/services/product.service";
import { ProductBrowser } from "@/components/storefront/ProductBrowser";
import { RouteFallback } from "@/components/RouteFallback";
import { absoluteSiteUrl, metaDescription } from "@/lib/seo/site";
import { SafeImage } from "@/components/ui/SafeImage";
import Link from "next/link";

export const instant = false;
const COLLECTION_FALLBACK_IMAGES: Record<string, string> = {
  "flower-gifts": "/Gemini_Generated_Image_8o94es8o94es8o94.jpeg",
  "floral-keepsakes": "/945399989_17897640810684316_3492362515782300320_n.webp",
  "handmade-accessories": "/Gemini_Generated_Image_5sghr55sghr55sgh.jpeg",
};

type CollectionDetailPageProps = {
  params: Promise<{ slug: string }>;
};

export async function generateMetadata({ params }: CollectionDetailPageProps): Promise<Metadata> {
  await io();
  const { slug } = await params;
  const collection = await prisma.collection.findFirst({ where: { slug, isActive: true } });
  if (!collection) return { title: "Collection not found", robots: { index: false, follow: false } };

  const description = metaDescription(collection.description || `Explore ${collection.name}, a thoughtful handmade gift collection from K Pink Studio.`);
  const image = collection.bannerUrl || "/opengraph-image";
  return {
    title: collection.name,
    description,
    alternates: { canonical: `/collections/${collection.slug}` },
    keywords: [collection.name, "handmade gift collection", "K Pink Studio"],
    openGraph: {
      type: "website",
      title: collection.name,
      description,
      url: absoluteSiteUrl(`/collections/${collection.slug}`),
      images: [{ url: image, alt: `${collection.name} gift collection` }],
    },
    twitter: { card: "summary_large_image", title: collection.name, description, images: [image] },
  };
}

export default function CollectionDetailPage(props: CollectionDetailPageProps) {
  return (
    <Suspense fallback={<RouteFallback />}>
      <CollectionDetailContent {...props} />
    </Suspense>
  );
}

async function CollectionDetailContent({
  params,
}: CollectionDetailPageProps) {
  await io();
  const { slug } = await params;
  const collection = await prisma.collection
    .findFirst({ where: { slug, isActive: true } })
    ;

  if (!collection || !collection.isActive) notFound();

  const products = await productService.listPublic({ collectionSlug: slug });
  const collectionProducts = products.map((product) => ({ id: product.id, slug: product.slug, title: product.title, shortDescription: product.shortDescription, basePrice: product.basePrice == null ? null : Number(product.basePrice), salePrice: product.salePrice == null ? null : Number(product.salePrice), status: product.status, categoryName: product.category?.name ?? null, collectionName: collection.name, brandName: product.brand?.name ?? null, imageFilters: product.images[0], imageUrl: product.images[0]?.url ?? null }));
  const categoryGroups = new Map<string, typeof collectionProducts>();
  for (const product of collectionProducts) {
    const groupName = product.categoryName || "Other handmade pieces";
    categoryGroups.set(groupName, [...(categoryGroups.get(groupName) ?? []), product]);
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
      <div className="grid overflow-hidden rounded-3xl border border-[var(--kp-soft-pink)] bg-[var(--kp-cream)] md:grid-cols-2">
        <div className="relative min-h-64 md:min-h-[24rem]">
          <SafeImage src={collection.bannerUrl || COLLECTION_FALLBACK_IMAGES[slug] || "/Gemini_Generated_Image_8o94es8o94es8o94.jpeg"} alt={collection.name} fill className="object-cover" />
        </div>
        <div className="flex flex-col justify-center p-7 sm:p-10">
          <span className="text-xs font-semibold uppercase tracking-[.18em] text-[var(--kp-accent)]">Handmade collection</span>
          <h1 className="mt-2 font-serif-display text-4xl font-semibold">{collection.name}</h1>
          {collection.description && <p className="mt-3 max-w-2xl text-sm leading-relaxed text-[var(--kp-text)]/80">{collection.description}</p>}
          <p className="mt-5 text-sm text-[var(--kp-text)]/65">Thoughtful handmade pieces, selected from the KPink Studio catalog.</p>
        </div>
      </div>

      {categoryGroups.size > 0 ? [...categoryGroups.entries()].map(([categoryName, categoryProducts], index) => <section key={categoryName} id={`category-${index + 1}`} className="mt-12 scroll-mt-28" aria-labelledby={`collection-category-${index + 1}`}><div className="mb-5 flex flex-wrap items-end justify-between gap-3 border-b border-[var(--gold)]/30 pb-3"><div><p className="text-[10px] font-semibold uppercase tracking-[.2em] text-[var(--gold)]">In this collection</p><h2 id={`collection-category-${index + 1}`} className="mt-1 font-serif-display text-2xl font-semibold text-[var(--kp-text)] sm:text-3xl">{categoryName}</h2></div><span className="text-xs font-medium text-[var(--kp-text)]/65">{categoryProducts.length} {categoryProducts.length === 1 ? "piece" : "pieces"}</span></div><ProductBrowser products={categoryProducts}/></section>) : <div className="mt-10 rounded-3xl border border-dashed border-[var(--kp-soft-pink)] bg-[var(--kp-cream)] px-6 py-10 text-center text-[var(--kp-text)]"><h2 className="font-serif-display text-2xl font-semibold">No products in this collection yet</h2><p className="mx-auto mt-2 max-w-lg text-sm text-[var(--kp-text)]/70">Products appear here when this collection is assigned to them in the admin catalog.</p><Link href="/products" className="mt-5 inline-flex rounded-full bg-[var(--kp-accent)] px-5 py-3 text-sm font-semibold text-white">Explore all products</Link></div>}
    </div>
  );
}

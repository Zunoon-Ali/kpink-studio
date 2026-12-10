import { Suspense } from "react";
import type { Metadata } from "next";
import { io } from "next/cache";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/db/prisma";
import { productService } from "@/services/product.service";
import { ProductCard } from "@/components/products/ProductCard";
import { RouteFallback } from "@/components/RouteFallback";
import { absoluteSiteUrl, metaDescription } from "@/lib/seo/site";
import { ScrollReveal } from "@/components/ui/ScrollReveal";
import { SafeImage } from "@/components/ui/SafeImage";
import Link from "next/link";

export const instant = false;
const COLLECTION_FALLBACKS: Record<string, { image: string; category: string }> = {
  "flower-gifts": { image: "/Gemini_Generated_Image_8o94es8o94es8o94.jpeg", category: "handmade-bouquets" },
  "floral-keepsakes": { image: "/945399989_17897640810684316_3492362515782300320_n.webp", category: "handmade-keychains" },
  "handmade-accessories": { image: "/Gemini_Generated_Image_5sghr55sghr55sgh.jpeg", category: "floral-accessories" },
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

  let products = await productService.listPublic({ collectionSlug: slug });
  if (products.length === 0 && COLLECTION_FALLBACKS[slug]) {
    products = await productService.listPublic({ categorySlug: COLLECTION_FALLBACKS[slug].category });
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
      <div className="grid overflow-hidden rounded-3xl border border-[var(--kp-soft-pink)] bg-[var(--kp-cream)] md:grid-cols-2">
        <div className="relative min-h-64 md:min-h-[24rem]">
          <SafeImage src={collection.bannerUrl || COLLECTION_FALLBACKS[slug]?.image || "/Gemini_Generated_Image_8o94es8o94es8o94.jpeg"} alt={collection.name} fill className="object-cover" />
        </div>
        <div className="flex flex-col justify-center p-7 sm:p-10">
          <span className="text-xs font-semibold uppercase tracking-[.18em] text-[var(--kp-accent)]">Handmade collection</span>
          <h1 className="mt-2 font-serif-display text-4xl font-semibold">{collection.name}</h1>
          {collection.description && <p className="mt-3 max-w-2xl text-sm leading-relaxed text-[var(--kp-text)]/80">{collection.description}</p>}
          <p className="mt-5 text-sm text-[var(--kp-text)]/65">Thoughtful handmade pieces, selected from the KPink Studio catalog.</p>
        </div>
      </div>

      {products.length > 0 ? <div className="product-grid mt-10">
        {products.map((p, index) => (
          <ScrollReveal key={p.id} delay={(index % 3) * 70}>
            <ProductCard
              slug={p.slug}
              title={p.title}
              shortDescription={p.shortDescription}
              basePrice={Number(p.basePrice)}
              salePrice={p.salePrice ? Number(p.salePrice) : null}
              status={p.status}
              categoryName={p.category?.name}
              brandName={p.brand?.name}
              imageFilters={p.images[0]}
              imageUrl={p.images?.[0]?.url}
            />
          </ScrollReveal>
        ))}
      </div> : <div className="mt-10 rounded-3xl border border-dashed border-[var(--kp-soft-pink)] bg-white/70 px-6 py-10 text-center"><h2 className="font-serif-display text-2xl font-semibold">More pieces are on the way</h2><p className="mx-auto mt-2 max-w-lg text-sm text-[var(--kp-text)]/70">This collection is ready to grow. Browse the catalog for currently available handmade gifts.</p><Link href="/products" className="mt-5 inline-flex rounded-full bg-[var(--kp-accent)] px-5 py-3 text-sm font-semibold text-white">Explore the catalog</Link></div>}
    </div>
  );
}

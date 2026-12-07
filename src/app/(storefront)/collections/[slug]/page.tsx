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

export const instant = false;

type CollectionDetailPageProps = {
  params: Promise<{ slug: string }>;
};

export async function generateMetadata({ params }: CollectionDetailPageProps): Promise<Metadata> {
  await io();
  const { slug } = await params;
  const collection = await prisma.collection.findFirst({ where: { slug, isActive: true } }).catch(() => null);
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
    .catch(() => null);

  if (!collection || !collection.isActive) notFound();

  const products = await productService.listPublic({ collectionSlug: slug });

  return (
    <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
      <div className="rounded-3xl bg-[var(--kp-cream)] p-8 text-center">
        <h1 className="font-serif-display text-4xl font-semibold">
          {collection.name}
        </h1>
        {collection.description && (
          <p className="mx-auto mt-3 max-w-2xl text-sm text-[var(--kp-text)]/80">
            {collection.description}
          </p>
        )}
      </div>

      <div className="product-grid mt-10">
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
              imageUrl={p.images?.[0]?.url}
            />
          </ScrollReveal>
        ))}
      </div>
    </div>
  );
}

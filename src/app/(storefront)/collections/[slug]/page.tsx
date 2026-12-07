import { Suspense } from "react";
import { io } from "next/cache";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/db/prisma";
import { productService } from "@/services/product.service";
import { ProductCard } from "@/components/products/ProductCard";
import { RouteFallback } from "@/components/RouteFallback";

export const instant = false;

type CollectionDetailPageProps = {
  params: Promise<{ slug: string }>;
};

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
    .findUnique({ where: { slug } })
    .catch(() => null);

  if (!collection) notFound();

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

      <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {products.map((p) => (
          <ProductCard
            key={p.id}
            slug={p.slug}
            title={p.title}
            shortDescription={p.shortDescription}
            basePrice={Number(p.basePrice)}
            salePrice={p.salePrice ? Number(p.salePrice) : null}
            status={p.status}
            categoryName={p.category?.name}
            imageUrl={p.images?.[0]?.url}
          />
        ))}
      </div>
    </div>
  );
}

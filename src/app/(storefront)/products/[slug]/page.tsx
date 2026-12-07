import { Suspense } from "react";
import type { Metadata } from "next";
import Image from "next/image";
import { io } from "next/cache";
import { notFound } from "next/navigation";
import { productService } from "@/services/product.service";
import { AddToCartForm } from "@/components/products/AddToCartForm";
import { RouteFallback } from "@/components/RouteFallback";
import { absoluteSiteUrl, metaDescription } from "@/lib/seo/site";

export const instant = false;

type ProductDetailPageProps = {
  params: Promise<{ slug: string }>;
};

export async function generateMetadata({ params }: ProductDetailPageProps): Promise<Metadata> {
  await io();
  const { slug } = await params;
  const product = await productService.getBySlug(slug);
  if (!product) {
    return { title: "Product not found", robots: { index: false, follow: false } };
  }

  const description = metaDescription(product.shortDescription || product.description);
  const image = product.images?.[0]?.url || "/opengraph-image";

  return {
    title: product.title,
    description,
    alternates: { canonical: `/products/${product.slug}` },
    keywords: [product.title, product.category?.name, "handmade gift", "K Pink Studio"].filter((keyword): keyword is string => Boolean(keyword)),
    openGraph: {
      type: "website",
      title: product.title,
      description,
      url: absoluteSiteUrl(`/products/${product.slug}`),
      images: [{ url: image, alt: product.images?.[0]?.altText || product.title }],
    },
    twitter: { card: "summary_large_image", title: product.title, description, images: [image] },
    robots: { index: !["DRAFT", "ARCHIVED"].includes(product.status), follow: true },
  };
}

export default function ProductDetailPage(props: ProductDetailPageProps) {
  return (
    <Suspense fallback={<RouteFallback />}>
      <ProductDetailContent {...props} />
    </Suspense>
  );
}

async function ProductDetailContent({
  params,
}: ProductDetailPageProps) {
  await io();
  const { slug } = await params;
  const product = await productService.getBySlug(slug);
  if (!product || ["DRAFT", "ARCHIVED"].includes(product.status)) notFound();

  const purchasable =
    product.status === "PUBLISHED" || product.status === "MADE_TO_ORDER";
  const displayPrice = Number(product.salePrice ?? product.basePrice);
  const productStructuredData = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: product.title,
    description: product.shortDescription || product.description,
    sku: product.sku,
    brand: { "@type": "Brand", name: "K Pink Studio" },
    category: product.category?.name,
    image: product.images?.map((image) => image.url),
    ...(purchasable
      ? {
          offers: {
            "@type": "Offer",
            priceCurrency: "PKR",
            price: displayPrice,
            availability: product.status === "MADE_TO_ORDER" ? "https://schema.org/PreOrder" : "https://schema.org/InStock",
            url: absoluteSiteUrl(`/products/${product.slug}`),
            itemCondition: "https://schema.org/NewCondition",
          },
        }
      : {}),
  };

  return (
    <div className="mx-auto max-w-6xl px-4 py-14 sm:px-6 lg:px-8">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(productStructuredData).replace(/</g, "\\u003c") }} />
      <div className="grid gap-10 md:grid-cols-2">
        <div className="relative aspect-square overflow-hidden rounded-3xl border border-[var(--kp-soft-pink)] bg-[var(--kp-cream)]">
          {product.images?.[0]?.url ? (
            <Image src={product.images[0].url} alt={product.images[0].altText || product.title} fill sizes="(max-width: 768px) 100vw, 50vw" unoptimized className="object-cover" />
          ) : (
            <div className="flex h-full items-center justify-center text-sm uppercase tracking-widest text-[var(--kp-accent)]">
              KPink Studio
            </div>
          )}
        </div>

        <div>
          <span className="text-xs font-semibold uppercase tracking-widest text-[var(--kp-accent)]">
            {product.category?.name || product.status.replace(/_/g, " ")}
          </span>
          <h1 className="mt-2 font-serif-display text-3xl font-semibold sm:text-4xl">
            {product.title}
          </h1>
          <p className="mt-3 text-2xl font-semibold text-[var(--kp-text)]">
            PKR {displayPrice.toLocaleString()}
          </p>
          <p className="mt-4 leading-relaxed text-[var(--kp-text)]/80">
            {product.description}
          </p>
          {product.materials && (
            <p className="mt-3 text-xs text-[var(--kp-text)]/70">
              <strong>Materials:</strong> {product.materials}
            </p>
          )}

          <AddToCartForm
            productId={product.id}
            slug={product.slug}
            title={product.title}
            basePrice={displayPrice}
            imageUrl={product.images?.[0]?.url}
            purchasable={purchasable}
            variants={product.variants.map((v) => ({
              id: v.id,
              name: v.name,
              priceDelta: Number(v.priceDelta),
            }))}
          />
        </div>
      </div>
    </div>
  );
}

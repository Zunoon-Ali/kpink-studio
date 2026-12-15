import { Suspense } from "react";
import type { Metadata } from "next";
import { io } from "next/cache";
import { notFound } from "next/navigation";
import { productService } from "@/services/product.service";
import { AddToCartForm } from "@/components/products/AddToCartForm";
import { RouteFallback } from "@/components/RouteFallback";
import { absoluteSiteUrl, metaDescription } from "@/lib/seo/site";
import { ProductGallery } from "@/components/products/ProductGallery";
import { ProductEngagement } from "@/components/products/ProductEngagement";
import { RelatedProductsCarousel } from "@/components/products/RelatedProductsCarousel";
import { prisma } from "@/lib/db/prisma";
import type { Prisma } from "@prisma/client";
import { brandingService } from "@/services/branding.service";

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
  const coverImage = product.images?.find((media) => !media.altText.startsWith("[video]"));
  const image = coverImage?.url || "/opengraph-image";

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
      images: [{ url: image, alt: coverImage?.altText || product.title }],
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
  const settings = await brandingService.getSettings();

  const rawPrice = product.salePrice ?? product.basePrice;
  const displayPrice = rawPrice == null ? null : Number(rawPrice);
  const whatsappPhone = (settings.contactPhone || "923333183167").replace(/\D/g, "").replace(/^0/, "92");
  const quoteMessage = encodeURIComponent(`Assalam-o-Alaikum KPink Studio, please share the price for ${product.title}: ${absoluteSiteUrl(`/products/${product.slug}`)}`);
  const quoteUrl = `https://wa.me/${whatsappPhone}?text=${quoteMessage}`;
  const purchasable =
    (product.status === "PUBLISHED" || product.status === "MADE_TO_ORDER") &&
    displayPrice != null;
  const relatedWhere: Prisma.ProductWhereInput = { id: { not: product.id }, status: { in: ["PUBLISHED", "MADE_TO_ORDER"] } };
  const relatedSelect: Prisma.ProductSelect = { slug: true, title: true, shortDescription: true, basePrice: true, salePrice: true, status: true, category: { select: { name: true } }, brand: { select: { name: true } }, images: { select: { url: true, altText: true, brightness: true, contrast: true, saturation: true }, orderBy: [{ isPrimary: "desc" }, { sortOrder: "asc" }], take: 4 } };
  const [collectionRows, categoryRows, catalogRows] = await Promise.all([
    product.collectionId ? prisma.product.findMany({ where: { ...relatedWhere, collectionId: product.collectionId }, select: relatedSelect, orderBy: [{ isFeatured: "desc" }, { createdAt: "desc" }], take: 10 }) : Promise.resolve([]),
    product.categoryId ? prisma.product.findMany({ where: { ...relatedWhere, categoryId: product.categoryId }, select: relatedSelect, orderBy: [{ isFeatured: "desc" }, { createdAt: "desc" }], take: 10 }) : Promise.resolve([]),
    prisma.product.findMany({ where: relatedWhere, select: relatedSelect, orderBy: [{ isFeatured: "desc" }, { createdAt: "desc" }], take: 10 }),
  ]);
  const mapRelated = (rows: typeof catalogRows) => rows.map((item) => { const image = item.images.find((media) => !media.altText.startsWith("[video]")); return { slug: item.slug, title: item.title, shortDescription: item.shortDescription, basePrice: item.basePrice == null ? null : Number(item.basePrice), salePrice: item.salePrice === null ? null : Number(item.salePrice), status: item.status, categoryName: item.category?.name ?? null, brandName: item.brand?.name ?? null, imageUrl: image?.url ?? null, imageFilters: image ? { brightness: image.brightness, contrast: image.contrast, saturation: image.saturation } : undefined }; });
  const productStructuredData = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: product.title,
    description: product.shortDescription || product.description,
    sku: product.sku,
    brand: { "@type": "Brand", name: product.brand?.name || "K Pink Studio" },
    category: product.category?.name,
    image: product.images?.filter((image) => !image.altText.startsWith("[video]")).map((image) => image.url),
    ...(purchasable && displayPrice != null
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
        <ProductGallery title={product.title} images={product.images.map((image) => ({ url: image.url, altText: image.altText, brightness: image.brightness, contrast: image.contrast, saturation: image.saturation }))} />

        <div>
          <span className="text-xs font-semibold uppercase tracking-widest text-[var(--kp-accent)]">
            {product.brand?.name || product.category?.name || product.status.replace(/_/g, " ")}
          </span>
          <h1 className="mt-2 font-serif-display text-3xl font-semibold sm:text-4xl">
            {product.title}
          </h1>
          {displayPrice == null ? <a href={quoteUrl} target="_blank" rel="noopener noreferrer" className="mt-3 inline-flex rounded-full border border-[var(--kp-accent)] px-4 py-2 text-sm font-semibold text-[var(--kp-accent)] transition-colors hover:bg-[var(--kp-accent)] hover:text-white">Request price on WhatsApp ↗</a>
            : <p className="mt-3 text-2xl font-semibold text-[var(--kp-text)]">PKR {displayPrice.toLocaleString()}</p>}
          <p className="mt-4 leading-relaxed text-[var(--kp-text)]/80">
            {product.description}
          </p>
          {product.materials && (
            <p className="mt-3 text-xs text-[var(--kp-text)]/70">
              <strong>Materials:</strong> {product.materials}
            </p>
          )}

          {displayPrice !== null && <AddToCartForm
            productId={product.id}
            slug={product.slug}
            title={product.title}
            basePrice={displayPrice}
            imageUrl={product.images.find((media) => !media.altText.startsWith("[video]"))?.url}
            purchasable={purchasable}
            variants={product.variants.map((v) => ({
              id: v.id,
              name: v.name,
              priceDelta: Number(v.priceDelta),
            }))}
          />}
          <ProductEngagement productId={product.id} slug={product.slug} reviews={product.reviews} />
        </div>
      </div>
      {collectionRows.length > 0 && <RelatedProductsCarousel products={mapRelated(collectionRows)} title={`More from ${product.collection?.name ?? "this collection"}`} />}
      {categoryRows.length > 0 && <RelatedProductsCarousel products={mapRelated(categoryRows)} title={`More ${product.category?.name ?? "in this category"}`} />}
      <RelatedProductsCarousel products={mapRelated(catalogRows)} title="More from the catalog" />
    </div>
  );
}

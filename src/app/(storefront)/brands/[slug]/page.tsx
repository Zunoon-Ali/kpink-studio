import type { Metadata } from "next";
import { io } from "next/cache";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/db/prisma";
import { absoluteSiteUrl, metaDescription } from "@/lib/seo/site";
import { TaxonomyListing } from "@/components/storefront/TaxonomyListing";

export const instant = false;
type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  await io();
  const { slug } = await params;
  const brand = await prisma.brand.findFirst({ where: { slug, isActive: true } });
  if (!brand) return { title: "Brand not found", robots: { index: false, follow: false } };
  const description = metaDescription(brand.description || `Discover ${brand.name} handmade gifts at KPink Studio.`);
  return {
    title: brand.seoTitle || brand.name,
    description: metaDescription(brand.seoDesc || description),
    alternates: { canonical: `/brands/${slug}` },
    openGraph: { title: brand.seoTitle || brand.name, description, url: absoluteSiteUrl(`/brands/${slug}`), images: [{ url: brand.bannerUrl || brand.logoUrl || "/opengraph-image", alt: brand.name }] },
  };
}

export default async function BrandPage({ params }: Props) {
  await io();
  const { slug } = await params;
  const brand = await prisma.brand.findFirst({ where: { slug, isActive: true } });
  if (!brand) notFound();
  const products = await prisma.product.findMany({
    where: { brandId: brand.id, status: { in: ["PUBLISHED", "MADE_TO_ORDER"] } },
    include: { images: { orderBy: { sortOrder: "asc" }, take: 1 }, category: true, collection: true, brand: true },
    orderBy: [{ isFeatured: "desc" }, { createdAt: "desc" }],
  });
  return <TaxonomyListing name={brand.name} description={brand.description} products={products} />;
}

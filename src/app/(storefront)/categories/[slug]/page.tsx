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
  const category = await prisma.category.findFirst({ where: { slug, isActive: true } });
  if (!category) return { title: "Category not found", robots: { index: false, follow: false } };
  const description = metaDescription(category.description || `Browse handmade gifts in ${category.name} from KPink Studio.`);
  return {
    title: category.name,
    description,
    alternates: { canonical: `/categories/${slug}` },
    openGraph: { title: category.name, description, url: absoluteSiteUrl(`/categories/${slug}`), images: [{ url: category.imageUrl || "/opengraph-image", alt: category.name }] },
  };
}

export default async function CategoryPage({ params }: Props) {
  await io();
  const { slug } = await params;
  const category = await prisma.category.findFirst({ where: { slug, isActive: true } });
  if (!category) notFound();
  const products = await prisma.product.findMany({
    where: { categoryId: category.id, status: { in: ["PUBLISHED", "MADE_TO_ORDER"] } },
    include: { images: { orderBy: { sortOrder: "asc" }, take: 1 }, category: true, collection: true, brand: true },
    orderBy: [{ isFeatured: "desc" }, { createdAt: "desc" }],
  });
  return <TaxonomyListing name={category.name} description={category.description} products={products} />;
}

import type { MetadataRoute } from "next";
import { cacheLife, cacheTag, io } from "next/cache";
import { prisma } from "@/lib/db/prisma";
import { getSiteUrl } from "@/lib/seo/site";

async function getSitemapEntries() {
  "use cache";
  cacheLife("hours");
  cacheTag("sitemap");

  const [products, collections, posts, categories, brands] = await Promise.all([
    prisma.product
      .findMany({
        where: { status: { in: ["PUBLISHED", "MADE_TO_ORDER"] } },
        select: { slug: true, updatedAt: true },
      }),
    prisma.collection
      .findMany({
        where: { isActive: true },
        select: { slug: true, updatedAt: true },
      }),
    prisma.blogPost
      .findMany({
        where: { isPublished: true },
        select: { slug: true, updatedAt: true },
      }),
    prisma.category.findMany({ where: { isActive: true }, select: { slug: true, updatedAt: true } }),
    prisma.brand.findMany({ where: { isActive: true }, select: { slug: true, updatedAt: true } }),
  ]);

  return { products, collections, posts, categories, brands };
}

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  await io();
  const baseUrl = getSiteUrl().toString().replace(/\/$/, "");

  const staticRoutes: MetadataRoute.Sitemap = [
    { url: baseUrl, changeFrequency: "weekly", priority: 1 },
    { url: `${baseUrl}/about`, changeFrequency: "monthly", priority: 0.7 },
    { url: `${baseUrl}/collections`, changeFrequency: "weekly", priority: 0.9 },
    { url: `${baseUrl}/products`, changeFrequency: "daily", priority: 0.9 },
    { url: `${baseUrl}/bundles`, changeFrequency: "weekly", priority: 0.7 },
    { url: `${baseUrl}/upcoming`, changeFrequency: "weekly", priority: 0.5 },
    { url: `${baseUrl}/blog`, changeFrequency: "weekly", priority: 0.6 },
    { url: `${baseUrl}/faq`, changeFrequency: "monthly", priority: 0.5 },
    { url: `${baseUrl}/contact`, changeFrequency: "monthly", priority: 0.5 },
    { url: `${baseUrl}/shipping-policy`, changeFrequency: "yearly", priority: 0.2 },
    { url: `${baseUrl}/refund-policy`, changeFrequency: "yearly", priority: 0.2 },
    { url: `${baseUrl}/privacy-policy`, changeFrequency: "yearly", priority: 0.2 },
    { url: `${baseUrl}/terms`, changeFrequency: "yearly", priority: 0.2 },
  ];

  const { products, collections, posts, categories, brands } = await getSitemapEntries();

  return [
    ...staticRoutes,
    ...products.map((p) => ({
      url: `${baseUrl}/products/${p.slug}`,
      lastModified: p.updatedAt,
    })),
    ...collections.map((c) => ({
      url: `${baseUrl}/collections/${c.slug}`,
      lastModified: c.updatedAt,
    })),
    ...posts.map((b) => ({
      url: `${baseUrl}/blog/${b.slug}`,
      lastModified: b.updatedAt,
    })),
    ...categories.map((c) => ({ url: `${baseUrl}/categories/${c.slug}`, lastModified: c.updatedAt })),
    ...brands.map((b) => ({ url: `${baseUrl}/brands/${b.slug}`, lastModified: b.updatedAt })),
  ];
}

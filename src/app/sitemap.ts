import type { MetadataRoute } from "next";
import { cacheLife, cacheTag } from "next/cache";
import { prisma } from "@/lib/db/prisma";

async function getSitemapEntries() {
  "use cache";
  cacheLife("hours");
  cacheTag("sitemap");

  const [products, collections, posts] = await Promise.all([
    prisma.product
      .findMany({
        where: { status: { in: ["PUBLISHED", "MADE_TO_ORDER"] } },
        select: { slug: true, updatedAt: true },
      })
      .catch(() => []),
    prisma.collection
      .findMany({
        where: { isActive: true },
        select: { slug: true, updatedAt: true },
      })
      .catch(() => []),
    prisma.blogPost
      .findMany({
        where: { isPublished: true },
        select: { slug: true, updatedAt: true },
      })
      .catch(() => []),
  ]);

  return { products, collections, posts };
}

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const baseUrl = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";

  const staticRoutes = [
    "",
    "/about",
    "/collections",
    "/products",
    "/bundles",
    "/upcoming",
    "/blog",
    "/faq",
    "/contact",
  ].map((route) => ({
    url: `${baseUrl}${route}`,
  }));

  const { products, collections, posts } = await getSitemapEntries();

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
  ];
}

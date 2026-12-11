import type { ProductStatus } from "@prisma/client";
import type { IProductService, ProductDetail } from "@/contracts/services";
import { prisma } from "@/lib/db/prisma";

const PUBLIC_STATUSES: ProductStatus[] = [
  "PUBLISHED",
  "MADE_TO_ORDER",
];

export const productService: IProductService = {
  async listPublic(filters) {
    return prisma.product.findMany({
        where: {
          status: filters?.status
            ? filters.status
            : { in: PUBLIC_STATUSES },
          isFeatured: filters?.featured,
          category: filters?.categorySlug
            ? { slug: filters.categorySlug, isActive: true }
            : undefined,
          collection: filters?.collectionSlug
            ? { slug: filters.collectionSlug, isActive: true }
            : undefined,
          OR: filters?.search
            ? [
                { title: { contains: filters.search, mode: "insensitive" } },
                {
                  shortDescription: {
                    contains: filters.search,
                    mode: "insensitive",
                  },
                },
                {
                  description: {
                    contains: filters.search,
                    mode: "insensitive",
                  },
                },
                { tags: { has: filters.search.toLowerCase() } },
                { materials: { contains: filters.search, mode: "insensitive" } },
                { category: { name: { contains: filters.search, mode: "insensitive" } } },
                { collection: { name: { contains: filters.search, mode: "insensitive" } } },
                { brand: { name: { contains: filters.search, mode: "insensitive" } } },
              ]
            : undefined,
        },
        include: {
          images: { orderBy: [{ isPrimary: "desc" }, { sortOrder: "asc" }], ...(filters?.featured ? { take: 1 } : {}) },
          category: true,
          collection: true,
          brand: true,
          variants: { where: { isActive: true } },
        },
        orderBy: [{ isFeatured: "desc" }, { createdAt: "desc" }],
        ...(filters?.featured ? { take: 6 } : {}),
      });
  },

  async listPublicPage(filters) {
    const pageSize = Math.min(Math.max(filters?.pageSize ?? 12, 1), 48);
    const page = Math.max(filters?.page ?? 1, 1);
    const search = filters?.search?.trim().slice(0, 120);
    const where = {
      status: { in: PUBLIC_STATUSES },
      category: filters?.categorySlug
        ? { slug: filters.categorySlug, isActive: true }
        : undefined,
      collection: filters?.collectionSlug
        ? { slug: filters.collectionSlug, isActive: true }
        : undefined,
      brand: filters?.brandSlug
        ? { slug: filters.brandSlug, isActive: true }
        : undefined,
      OR: search
        ? [
            { title: { contains: search, mode: "insensitive" as const } },
            { shortDescription: { contains: search, mode: "insensitive" as const } },
            { description: { contains: search, mode: "insensitive" as const } },
            { materials: { contains: search, mode: "insensitive" as const } },
            { tags: { has: search.toLowerCase() } },
            { category: { name: { contains: search, mode: "insensitive" as const } } },
            { collection: { name: { contains: search, mode: "insensitive" as const } } },
            { brand: { name: { contains: search, mode: "insensitive" as const } } },
          ]
        : undefined,
    };
    const orderBy = filters?.sort === "price-low"
      ? [{ salePrice: { sort: "asc" as const, nulls: "last" as const } }, { basePrice: "asc" as const }]
      : filters?.sort === "price-high"
        ? [{ salePrice: { sort: "desc" as const, nulls: "last" as const } }, { basePrice: "desc" as const }]
        : [{ isFeatured: "desc" as const }, { createdAt: "desc" as const }];

      const [products, total] = await Promise.all([
        prisma.product.findMany({
          where,
          include: {
            images: { orderBy: [{ isPrimary: "desc" }, { sortOrder: "asc" }], take: 4 },
            category: true,
            collection: true,
            brand: true,
          },
          orderBy,
          skip: (page - 1) * pageSize,
          take: pageSize,
        }),
        prisma.product.count({ where }),
      ]);
      return { products, total, page, pageSize };
  },

  async getBySlug(slug: string): Promise<ProductDetail | null> {
    return prisma.product.findUnique({
        where: { slug, status: { in: PUBLIC_STATUSES } },
        include: {
          images: { orderBy: [{ isPrimary: "desc" }, { sortOrder: "asc" }] },
          category: true,
          collection: true,
          brand: true,
          variants: { where: { isActive: true } },
          reviews: { where: { isApproved: true }, orderBy: { createdAt: "desc" } },
        },
      });
  },
};

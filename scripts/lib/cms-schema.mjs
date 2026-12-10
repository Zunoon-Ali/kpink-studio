const EXPECTED = {
  Brand: ["id", "name", "slug", "description", "logoUrl", "bannerUrl", "isActive", "sortOrder", "seoTitle", "seoDesc", "createdAt", "updatedAt"],
  Category: ["id", "name", "slug", "isActive"],
  Collection: ["id", "name", "slug", "isActive"],
  Product: ["id", "title", "slug", "sku", "categoryId", "collectionId", "brandId", "status", "materialCost", "labourCost", "crafterCost", "wrappingCost", "packagingCost", "boxingCost", "additionalCost"],
  ProductImage: ["id", "productId", "url", "altText", "brightness", "contrast", "saturation"],
  SiteSettings: ["id", "homepageSeededAt", "storefrontSeededAt", "goldColor", "seoTitle", "seoDescription", "seoImageUrl"],
  PageSection: ["id", "pageKey", "sectionKey", "config", "isEnabled"],
  ProcessStep: ["id", "title", "description", "sortOrder", "isActive", "createdAt", "updatedAt"],
  PopupCampaign: ["id", "title", "description", "imageUrl", "ctaLabel", "ctaHref", "couponCode", "delaySeconds", "frequencyDays", "isActive", "startsAt", "endsAt", "sortOrder", "createdAt", "updatedAt"],
  Faq: ["id", "question", "answer", "isActive"],
  BlogPost: ["id", "slug", "title", "isPublished"],
  Testimonial: ["id", "customerName", "quote", "isPublished", "isFeatured", "rating", "sortOrder", "updatedAt"],
};

export async function inspectCmsSchema(prisma) {
  const columns = await prisma.$queryRaw`
    SELECT table_name, column_name
    FROM information_schema.columns
    WHERE table_schema = 'public'
  `;
  const found = new Map();
  for (const { table_name, column_name } of columns) {
    if (!found.has(table_name)) found.set(table_name, new Set());
    found.get(table_name).add(column_name);
  }

  const missing = [];
  for (const [table, expectedColumns] of Object.entries(EXPECTED)) {
    const actualColumns = found.get(table);
    if (!actualColumns) {
      missing.push(`${table} (table)`);
      continue;
    }
    for (const column of expectedColumns) {
      if (!actualColumns.has(column)) missing.push(`${table}.${column}`);
    }
  }

  let migrations = [];
  if (found.has("_prisma_migrations")) {
    migrations = await prisma.$queryRaw`
      SELECT migration_name, finished_at IS NOT NULL AS finished
      FROM public."_prisma_migrations"
      ORDER BY started_at
    `;
  } else {
    missing.push("_prisma_migrations (table)");
  }

  return { missing, migrations };
}

export async function requireCmsSchema(prisma) {
  const { missing } = await inspectCmsSchema(prisma);
  if (missing.length) {
    throw new Error(
      `CMS database schema is incomplete (${missing.join(", ")}). Seeds stopped without writing. Check DATABASE_URL and DIRECT_URL point to the same Neon database, then compare the live schema with the migration ledger. Do not reset the database or mark migrations applied until the missing objects are reconciled.`,
    );
  }
}

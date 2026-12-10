import { PrismaClient } from "@prisma/client";
import { requireCmsSchema } from "./lib/cms-schema.mjs";

const prisma = new PrismaClient();

// Inserts clearly labelled, inactive/demo CMS records. Upsert updates are empty by design,
// so reruns never replace content edited by an administrator.
const demoCategories = [
  ["demo-handmade-bouquets", "DEMO · Handmade Bouquets"],
  ["demo-floral-accessories", "DEMO · Floral Accessories"],
  ["demo-gajra-crafts", "DEMO · Gajra & Floral Crafts"],
];

const demoCollections = [
  ["demo-studio-samples", "DEMO · Studio Samples", "Draft examples for reviewing the catalog experience."],
  ["demo-upcoming-creations", "DEMO · Upcoming Creations", "Draft examples for future handmade pieces."],
];

const demoProducts = [
  { slug: "demo-pipe-cleaner-rose-bouquet", sku: "DEMO-ROSE-BOUQUET", title: "DEMO · Pipe-cleaner rose bouquet", categorySlug: demoCategories[0][0], collectionSlug: demoCollections[0][0] },
  { slug: "demo-mixed-flower-bouquet", sku: "DEMO-MIXED-BOUQUET", title: "DEMO · Mixed flower bouquet", categorySlug: demoCategories[0][0], collectionSlug: demoCollections[0][0] },
  { slug: "demo-floral-keychain", sku: "DEMO-FLORAL-KEYCHAIN", title: "DEMO · Handmade floral keychain", categorySlug: demoCategories[1][0], collectionSlug: demoCollections[0][0] },
  { slug: "demo-mini-flower-arrangement", sku: "DEMO-MINI-ARRANGEMENT", title: "DEMO · Mini flower arrangement", categorySlug: demoCategories[0][0], collectionSlug: demoCollections[0][0] },
  { slug: "demo-handmade-gajra", sku: "DEMO-HANDMADE-GAJRA", title: "DEMO · Handmade gajra", categorySlug: demoCategories[2][0], collectionSlug: demoCollections[1][0] },
];

const demoPosts = [
  ["demo-how-pipe-cleaner-flowers-are-created", "DEMO · How handmade pipe-cleaner flowers are created", "A draft guide to shaping a handmade flower, from stem to petal.", "Start with a simple stem, shape each petal by hand, then arrange the finished blooms with care. This sample article is unpublished until reviewed."],
  ["demo-choosing-a-handmade-bouquet", "DEMO · Choosing a handmade bouquet", "A draft guide to choosing a thoughtful floral gift.", "Think about the recipient's favourite colours, the occasion, and the size of arrangement that feels right. This sample article is unpublished until reviewed."],
  ["demo-caring-for-floral-creations", "DEMO · Caring for handmade floral creations", "A draft guide to keeping a handmade arrangement tidy.", "Keep handmade floral crafts away from moisture and store them gently when not on display. This sample article is unpublished until reviewed."],
  ["demo-handmade-gifts-for-occasions", "DEMO · Handmade gifts for special occasions", "A draft collection of ideas for meaningful handmade gifts.", "A small handmade keepsake can make a thoughtful addition to a celebration. This sample article is unpublished until reviewed."],
];

try {
  await requireCmsSchema(prisma);
  const brand = await prisma.brand.upsert({
    where: { slug: "demo-kpink-samples" },
    update: {},
    create: { name: "DEMO · KPink Catalog Samples", slug: "demo-kpink-samples", description: "Inactive sample brand for CMS review.", isActive: false },
  });

  for (const [slug, name] of demoCategories) {
    await prisma.category.upsert({ where: { slug }, update: {}, create: { name, slug, isActive: false } });
  }

  for (const [slug, name, description] of demoCollections) {
    await prisma.collection.upsert({ where: { slug }, update: {}, create: { name, slug, description, isActive: false } });
  }

  for (const sample of demoProducts) {
    const category = await prisma.category.findUniqueOrThrow({ where: { slug: sample.categorySlug } });
    const collection = await prisma.collection.findUniqueOrThrow({ where: { slug: sample.collectionSlug } });
    await prisma.product.upsert({
      where: { slug: sample.slug },
      update: {},
      create: {
        title: sample.title,
        slug: sample.slug,
        sku: sample.sku,
        shortDescription: "CMS sample only. Review and replace before publishing.",
        description: "This is a clearly labelled demo record. Confirm product details, photos, and price before publishing.",
        basePrice: 0,
        inventoryQty: 0,
        status: "DRAFT",
        categoryId: category.id,
        collectionId: collection.id,
        brandId: brand.id,
        isFeatured: false,
        tags: ["demo", "draft"],
        seoTitle: sample.title,
        seoDescription: "Unpublished catalog sample. Not available for sale.",
      },
    });
  }

  for (const [slug, title, excerpt, content] of demoPosts) {
    await prisma.blogPost.upsert({
      where: { slug },
      update: {},
      create: { slug, title, excerpt, content, category: "DEMO · Draft Guide", isPublished: false, seoTitle: title, seoDescription: excerpt },
    });
  }

  const faqs = [
    ["demo-faq-custom-orders", "Can I ask about a custom creation?", "Use the contact page to ask the studio about a custom idea. This sample answer should be reviewed before publication."],
    ["demo-faq-care", "How should I care for a handmade floral craft?", "Keep it dry and handle delicate details gently. This sample answer should be reviewed before publication."],
  ];
  for (const [id, question, answer] of faqs) {
    await prisma.faq.upsert({ where: { id }, update: {}, create: { id, question, answer, category: "DEMO · Review before publishing", isActive: false } });
  }

  const steps = [
    ["demo-process-design", "DEMO · Shape the idea", "A sample step for previewing the process section."],
    ["demo-process-handcraft", "DEMO · Craft by hand", "A sample step for previewing the process section."],
    ["demo-process-wrap", "DEMO · Prepare a gift", "A sample step for previewing the process section."],
  ];
  for (let index = 0; index < steps.length; index += 1) {
    const [id, title, description] = steps[index];
    await prisma.processStep.upsert({ where: { id }, update: {}, create: { id, title, description, sortOrder: index, isActive: false } });
  }

  await prisma.testimonial.upsert({
    where: { id: "demo-testimonial-unpublished" },
    update: {},
    create: { id: "demo-testimonial-unpublished", customerName: "DEMO ONLY · Replace with approved customer", quote: "Sample testimonial record for CMS preview. Not customer feedback.", isFeatured: false, isPublished: false, sortOrder: 0 },
  });

  console.info("Demo CMS records inserted where missing. Products, categories, collections, FAQs, process steps, and testimonial are inactive or draft; blog posts are unpublished. No images, prices, stock, existing edits, or real customer claims were added.");
} finally {
  await prisma.$disconnect();
}

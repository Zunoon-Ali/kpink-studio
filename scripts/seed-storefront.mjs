import { PrismaClient } from "@prisma/client";
import { requireCmsSchema } from "./lib/cms-schema.mjs";

const prisma = new PrismaClient();
const now = new Date();

const sections = [
  ["announcement", 0, { words: ["HANDMADE IN KARACHI", "THOUGHTFUL HANDMADE GIFTS", "CRAFTED WITH CARE"] }],
  ["marquee", 20, { words: ["Handmade", "Petal by petal", "Thoughtfully gifted", "KPink Studio"] }],
  ["collections", 25, { eyebrow: "Curated for you", title: "Little things to make a moment feel special.", ctaLabel: "Browse collections", ctaHref: "/collections" }],
  ["gift-finder", 26, { eyebrow: "Find a thoughtful gift", title: "A handmade detail for someone special.", allLabel: "All gifts" }],
  ["discover", 27, { eyebrow: "From the studio", title: "Handmade pieces to keep close.", ctaLabel: "Explore the shop", ctaHref: "/products" }],
  ["story-chapters", 30, { chapters: [
    { num: "01", title: "Start with a flower idea.", desc: "Choose a colour, shape, or small detail that feels right for the occasion." },
    { num: "02", title: "Shape each detail by hand.", desc: "Pipe-cleaner stems and petals can be arranged into playful floral keepsakes." },
    { num: "03", title: "Make it ready to gift.", desc: "A thoughtful finish turns a handmade piece into a personal little surprise." },
  ] }],
  ["maker", 40, { scriptNote: "A little about KPink Studio", title: "Handmade, with a little heart.", body: "KPink Studio is a Karachi handmade crafts brand creating floral gifts, bouquets, gajra, keychains, and thoughtful accessories.", signature: "KPink Studio", ctaLabel: "Read our story", ctaHref: "/about", images: [] }],
  ["process", 45, { eyebrow: "Made with care", title: "From a small idea to a thoughtful gift." }],
  ["instagram", 50, { handle: "@kpinkstudioo", profileUrl: "https://www.instagram.com/kpinkstudioo/", tiles: [] }],
  ["stories", 55, { eyebrow: "The journal", title: "Ideas for thoughtful handmade gifting.", ctaLabel: "Read the journal", ctaHref: "/blog" }],
  ["testimonials", 60, { eyebrow: "Customer notes", title: "Kind words from our community." }],
];

const aboutSections = [
  ["about-mission", 10, "Our approach", "We make handmade floral crafts and small accessories with attention to colour, detail, and the feeling behind a gift."],
  ["about-craft", 20, "Our craft", "From bouquets and arrangements to gajra and keychains, KPink Studio brings floral details into keepsakes and gifts."],
];

const categories = [
  { slug: "handmade-bouquets", name: "Handmade Bouquets", description: "Floral gift ideas and handmade bouquet designs.", sortOrder: 10 },
  { slug: "floral-accessories", name: "Floral Accessories", description: "Small handmade accessories with floral details.", sortOrder: 20 },
  { slug: "gajra-floral-crafts", name: "Gajra & Floral Crafts", description: "Traditional floral inspiration and handmade craft ideas.", sortOrder: 30 },
  { slug: "handmade-keychains", name: "Handmade Keychains", description: "Small keepsakes and accessories to carry along.", sortOrder: 40 },
];

const collections = [
  { slug: "flower-gifts", name: "Flower Gifts", description: "Handmade flowers and arrangement ideas for thoughtful gifting.", sortOrder: 10 },
  { slug: "floral-keepsakes", name: "Floral Keepsakes", description: "Little floral details made to be kept and enjoyed.", sortOrder: 20 },
  { slug: "handmade-accessories", name: "Handmade Accessories", description: "Accessories and small craft ideas from KPink Studio.", sortOrder: 30 },
];

const processSteps = [
  ["store-process-idea", "Choose a thoughtful idea", "Start with the person, moment, or colour that inspired the gift."],
  ["store-process-handmade", "Shape the floral details", "Arrange the handmade stems, petals, and finishing touches."],
  ["store-process-gift", "Prepare it for gifting", "Add a considered finish so the piece feels special to give."],
];

const faqs = [
  ["store-faq-crafts", "What kinds of crafts does KPink Studio make?", "KPink Studio focuses on handmade floral crafts, pipe-cleaner bouquets, arrangements, gajra, keychains, and accessories."],
  ["store-faq-custom", "Can I ask about a custom gift?", "Yes. Contact the studio with your idea, and confirm the available options and details before placing an order."],
  ["store-faq-care", "How should I care for a handmade floral keepsake?", "Keep handmade floral crafts dry, handle delicate details gently, and dust them lightly when needed."],
  ["store-faq-availability", "How do I check whether a product is available?", "Check the product page for its current status. Contact the studio if you need help confirming a product detail."],
  ["store-faq-delivery-location", "How much is delivery?", "Delivery charges are not added at checkout. Share your full destination with KPink Studio on WhatsApp and the studio will confirm the delivery cost for your location."],
  ["store-faq-order-confirmation", "What happens after I place an order?", "You will receive an order reference by email when email delivery is configured. The studio will contact you on WhatsApp to confirm the handmade details and destination-based delivery charge."],
  ["store-faq-custom-colours", "Can I request a different colour or a gift note?", "Send your colour idea or gift message to KPink Studio on WhatsApp. Custom options are confirmed with you before the piece is prepared."],
  ["store-faq-made-to-order", "Do you make a piece after I place an order?", "Many KPink Studio pieces are made to order. The studio confirms availability, design details and the expected preparation time with you after your request."],
];

const posts = [
  {
    slug: "choosing-a-handmade-flower-gift",
    title: "Choosing a Handmade Flower Gift",
    coverImageUrl: "/Gemini_Generated_Image_8o94es8o94es8o94.jpeg",
    excerpt: "A few simple ways to choose a floral gift that feels personal.",
    content: "Think about the recipient’s favourite colours, the occasion, and whether they would enjoy a bouquet, a small arrangement, or a floral accessory. A short personal note can make a handmade gift feel even more considered. Product designs and availability vary, so check the relevant product page before ordering.",
    seoTitle: "Choosing a Handmade Flower Gift | KPink Studio",
  },
  {
    slug: "how-pipe-cleaner-flowers-take-shape",
    title: "How Pipe-Cleaner Flowers Take Shape",
    coverImageUrl: "/Gemini_Generated_Image_8o94es8o94es8o94 (2).jpeg",
    excerpt: "An introduction to shaping stems and petals into playful floral crafts.",
    content: "Pipe-cleaner flowers are made by bending and shaping soft craft stems into petals, leaves, and supports. Different folds and colour combinations create different looks. The exact construction depends on the design, and this guide describes general craft techniques rather than a specific product specification.",
    seoTitle: "How Pipe-Cleaner Flowers Take Shape | KPink Studio",
  },
  {
    slug: "caring-for-handmade-floral-keepsakes",
    title: "Caring for Handmade Floral Keepsakes",
    coverImageUrl: "/Gemini_Generated_Image_ygq3p5ygq3p5ygq3.jpeg",
    excerpt: "Gentle care helps handmade floral crafts stay tidy on display.",
    content: "Keep a handmade floral keepsake away from moisture. Handle delicate petals and stems gently, and remove dust with a soft brush or cloth. Store the piece where it will not be crushed. If a particular material needs different care, follow the instructions supplied with that item.",
    seoTitle: "Caring for Handmade Floral Keepsakes | KPink Studio",
  },
  {
    slug: "handmade-gift-ideas-for-special-moments",
    title: "Handmade Gift Ideas for Special Moments",
    coverImageUrl: "/Gemini_Generated_Image_8o94es8o94es8o94 (3).jpeg",
    excerpt: "Pair a handmade floral detail with a note for a thoughtful gesture.",
    content: "For birthdays, celebrations, or a simple thank-you, consider what the recipient enjoys and choose a gift that suits the moment. A small floral accessory, a keepsake, or an arrangement can be paired with a personal message. Check current product details and availability before making plans.",
    seoTitle: "Handmade Gift Ideas for Special Moments | KPink Studio",
  },
];

const headerLinks = [
  ["store-nav-shop", "Shop", "/products", 10],
  ["store-nav-collections", "Collections", "/collections", 20],
  ["store-nav-about", "Our Story", "/about", 30],
  ["store-nav-journal", "Journal", "/blog", 40],
  ["store-nav-faq", "FAQs", "/faq", 50],
  ["store-nav-contact", "Contact", "/contact", 60],
];
const footerLinks = [
  ["store-footer-shop", "Shop", "/products", 10],
  ["store-footer-upcoming", "Upcoming", "/upcoming", 20],
  ["store-footer-faq", "FAQs", "/faq", 30],
  ["store-footer-contact", "Contact", "/contact", 40],
  ["store-footer-shipping", "Shipping Policy", "/shipping-policy", 50],
  ["store-footer-refunds", "Refund Policy", "/refund-policy", 60],
];

try {
  await requireCmsSchema(prisma);
  const settings = await prisma.siteSettings.findUnique({ where: { id: "default" }, select: { storefrontSeededAt: true } });
  if (settings?.storefrontSeededAt) {
    console.info("Storefront starter content was already seeded. No records were changed.");
  } else {
    for (const [sectionKey, sortOrder, config] of sections) {
      await prisma.pageSection.upsert({
        where: { pageKey_sectionKey: { pageKey: "home", sectionKey } },
        update: {},
        create: { pageKey: "home", sectionKey, sortOrder, config, isEnabled: true },
      });
    }

    for (const [sectionKey, sortOrder, title, body] of aboutSections) {
      await prisma.pageSection.upsert({
        where: { pageKey_sectionKey: { pageKey: "about", sectionKey } },
        update: {},
        create: { pageKey: "about", sectionKey, title, body, sortOrder, isEnabled: true },
      });
    }

    await prisma.brand.upsert({
      where: { slug: "kpink-studio" },
      update: {},
      create: { name: "KPink Studio", slug: "kpink-studio", description: "Handmade floral crafts and thoughtful gifts from KPink Studio.", sortOrder: 0, isActive: true, seoTitle: "KPink Studio Handmade Gifts", seoDesc: "Explore handmade flowers, floral crafts, and thoughtful accessories from KPink Studio." },
    });

    for (const category of categories) {
      await prisma.category.upsert({ where: { slug: category.slug }, update: {}, create: { ...category, isActive: true } });
    }
    for (const collection of collections) {
      await prisma.collection.upsert({ where: { slug: collection.slug }, update: {}, create: { ...collection, isActive: true, isFeatured: true, seoTitle: collection.name, seoDesc: collection.description } });
    }

    for (const [id, title, description] of processSteps) {
      await prisma.processStep.upsert({ where: { id }, update: {}, create: { id, title, description, sortOrder: processSteps.findIndex((step) => step[0] === id), isActive: true } });
    }

    for (const [id, question, answer] of faqs) {
      const category = id === "store-faq-delivery-location" || id === "store-faq-order-confirmation" ? "Orders & Delivery" : id === "store-faq-custom-colours" || id === "store-faq-made-to-order" ? "Custom & Handmade" : "General";
      await prisma.faq.upsert({ where: { id }, update: {}, create: { id, question, answer, category, sortOrder: faqs.findIndex((faq) => faq[0] === id) + 1, isActive: true } });
    }

    for (const post of posts) {
      await prisma.blogPost.upsert({ where: { slug: post.slug }, update: {}, create: { ...post, category: "Gifting Guides", content: `${post.content}\n\nKPink Studio creates handmade floral crafts and thoughtful accessories. Product details and availability are shown on each product page.`, isPublished: true, publishedAt: now, seoDescription: post.excerpt } });
      await prisma.blogPost.updateMany({ where: { slug: post.slug, OR: [{ coverImageUrl: null }, { coverImageUrl: "" }] }, data: { coverImageUrl: post.coverImageUrl } });
    }

    for (const [id, label, href, sortOrder] of headerLinks) {
      await prisma.navigationItem.upsert({ where: { id }, update: {}, create: { id, label, href, location: "header", sortOrder, isActive: true } });
    }
    for (const [id, label, href, sortOrder] of footerLinks) {
      await prisma.navigationItem.upsert({ where: { id }, update: {}, create: { id, label, href, location: "footer", sortOrder, isActive: true } });
    }

    await prisma.socialLink.upsert({
      where: { id: "store-social-instagram" },
      update: {},
      create: { id: "store-social-instagram", platform: "Instagram", handle: "@kpinkstudioo", url: "https://www.instagram.com/kpinkstudioo/", isActive: true, sortOrder: 0 },
    });

    await prisma.siteSettings.upsert({
      where: { id: "default" },
      update: { storefrontSeededAt: now },
      create: { id: "default", storefrontSeededAt: now },
    });

    console.info("Storefront starter content inserted where missing: homepage/about sections, active categories and collections, public FAQs and process steps, published gifting guides, navigation, Instagram, and brand. Existing records were not updated; demo products remain drafts and testimonials remain unpublished.");
  }
} finally {
  await prisma.$disconnect();
}

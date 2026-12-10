import { PrismaClient } from "@prisma/client";
import { requireCmsSchema } from "./lib/cms-schema.mjs";

const prisma = new PrismaClient();

// Idempotent migration of the existing homepage copy into editable CMS rows.
// Existing rows are never overwritten, so running this again preserves admin edits.
const homepage = [
  {
    sectionKey: "hero",
    title: "Made with love,",
    subtitle: "Handmade flowers & thoughtful gifts from Karachi. Each petal placed. Each ribbon tied. Each parcel packed just for you.",
    ctaLabel: "Find their something",
    ctaHref: "#find-your-feeling",
    sortOrder: 10,
    config: {
      eyebrow: "Handmade in Karachi ✳ Made to Stay",
      titleA: "Made with love,",
      titleB: "gifted with meaning.",
      subtitle: "Handmade flowers & thoughtful gifts from Karachi. Each petal placed. Each ribbon tied. Each parcel packed just for you.",
      ctaPrimaryLabel: "Find their something",
      ctaPrimaryHref: "#find-your-feeling",
      ctaSecondaryLabel: "Explore collections",
      ctaSecondaryHref: "/collections",
      scrollLabel: "Scroll to find a gift",
      images: [],
    },
  },
  {
    sectionKey: "marquee",
    sortOrder: 20,
    config: { words: ["Handmade", "Petal by petal", "Wrapped with care", "Karachi", "Gifts that stay"] },
  },
  { sectionKey: "collections", sortOrder: 25, config: { eyebrow: "Curated Worlds", title: "Pieces to keep close.", ctaLabel: "See all collections →", ctaHref: "/collections" } },
  { sectionKey: "gift-finder", sortOrder: 26, config: { eyebrow: "Find Your Feeling", title: "Have someone in mind? Let's find their something special.", allLabel: "All" } },
  { sectionKey: "discover", sortOrder: 27, config: { eyebrow: "Discover Your Style", title: "Fresh from the studio table.", ctaLabel: "Shop every piece", ctaHref: "/products" } },
  { sectionKey: "process", sortOrder: 45, config: { eyebrow: "A Little Care in Every Part", title: "How every parcel comes to life." } },
  { sectionKey: "stories", sortOrder: 55, config: { eyebrow: "Studio Journal", title: "Stories of petals & ribbons.", ctaLabel: "Read all stories →", ctaHref: "/blog" } },
  { sectionKey: "testimonials", sortOrder: 60, config: { eyebrow: "Kind Words", title: "Little notes from happy hands." } },
  { sectionKey: "faq-intro", pageKey: "faq", sortOrder: 0, config: { title: "Frequently Asked Questions" } },
  { sectionKey: "upcoming-intro", pageKey: "upcoming", sortOrder: 0, config: { eyebrow: "New Arrivals", title: "Fresh from the studio.", subtitle: "Recently published handmade pieces." } },
  {
    sectionKey: "story-chapters",
    sortOrder: 30,
    config: {
      chapters: [
        { num: "01", title: "It starts with a single stem.", desc: "Soft chenille wire, twisted by hand until it holds the gentle curve of a real bloom." },
        { num: "02", title: "Every petal is placed by hand.", desc: "Layered one by one in blush, rose, and cream—crafted to never wilt or fade." },
        { num: "03", title: "Then it's wrapped like it's for someone we love.", desc: "Tied with satin ribbon, tucked with a handwritten note, and packed for Karachi & beyond." },
      ],
    },
  },
  {
    sectionKey: "maker",
    sortOrder: 40,
    config: {
      scriptNote: "A little note from our studio",
      title: "Crafted slowly, gifted deeply.",
      body: "KPink Studio began at a small desk in Karachi with a handful of pastel pipe cleaners, satin ribbons, and a simple wish: to make gifts that never wilt and always feel personal.",
      signature: "— With love, KPink",
      ctaLabel: "Get to know our story",
      ctaHref: "/about",
      images: [],
    },
  },
  {
    sectionKey: "instagram",
    sortOrder: 50,
    config: { handle: "@kpinkstudioo", profileUrl: "https://www.instagram.com/kpinkstudioo/", tiles: [] },
  },
  {
    sectionKey: "announcement",
    sortOrder: 0,
    config: { words: ["HANDMADE IN KARACHI", "MADE WITH LOVE, GIFTED WITH MEANING", "THOUGHTFUL HANDMADE GIFTS", "CRAFTED WITH CARE"] },
  },
];

try {
  await requireCmsSchema(prisma);
  const settings = await prisma.siteSettings.findUnique({ where: { id: "default" }, select: { homepageSeededAt: true } });
  const firstRun = !settings?.homepageSeededAt && (await prisma.pageSection.count({ where: { pageKey: "home" } })) === 0;
  if (firstRun) {
    for (const section of homepage) {
      const { pageKey = "home", ...data } = section;
      await prisma.pageSection.upsert({
        where: { pageKey_sectionKey: { pageKey, sectionKey: data.sectionKey } },
        update: {},
        create: { pageKey, isEnabled: true, ...data },
      });
    }
  }
  if (firstRun && await prisma.processStep.count() === 0) {
    await prisma.processStep.createMany({ data: [
      { title: "Made by hand", description: "Every petal twisted, every stitch looped by hand in our Karachi studio.", sortOrder: 0 },
      { title: "Wrapped with care", description: "Layered tissue, satin ribbon, and a handwritten note for someone special.", sortOrder: 1 },
      { title: "Ready to gift", description: "Finished with thoughtful details and prepared for a special moment.", sortOrder: 2 },
    ] });
  }
  const starterFaqs = [
    { id: "starter-faq-products", question: "What handmade gifts can I find at KPink Studio?", answer: "We craft pipe cleaner flower bouquets, ribbon rose bouquets, mini flower arrangements, flower keychains, floral hair clips, and personalized gift boxes.", category: "General", sortOrder: 0 },
    { id: "starter-faq-custom-gifts", question: "Can I customize a gift box or bouquet?", answer: "Yes! Many of our creations are made to order. You can add personalization notes on the product page or contact us on Instagram @kpinkstudioo.", category: "Orders", sortOrder: 1 },
  ];
  if (firstRun) {
    for (const faq of starterFaqs) {
      await prisma.faq.upsert({ where: { id: faq.id }, update: {}, create: faq });
    }
    await prisma.siteSettings.upsert({
      where: { id: "default" },
      update: { homepageSeededAt: new Date() },
      create: { id: "default", homepageSeededAt: new Date() },
    });
  }
  console.info(firstRun
    ? `Homepage starter content is now stored in the database (${homepage.length} sections).`
    : "Homepage content already exists. No existing content was changed.");
} finally {
  await prisma.$disconnect();
}

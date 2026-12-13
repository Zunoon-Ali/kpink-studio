import { prisma } from "@/lib/db/prisma";
import {
  getPageSections,
  getActiveCollections,
  getProcessSteps,
  getTestimonials,
  getLatestPosts,
} from "@/lib/cms";
import { HeroSection, type HeroConfig } from "@/components/home/HeroSection";
import { MarqueeStrip } from "@/components/home/MarqueeStrip";
import { StoryPinnedSection, type StoryChapter } from "@/components/home/StoryPinnedSection";
import { CollectionsHorizontal } from "@/components/home/CollectionsHorizontal";
import { GiftFinderSection } from "@/components/home/GiftFinderSection";
import { DiscoverGrid, type DbProductCard } from "@/components/home/DiscoverGrid";
import { MeetTheMaker, type MakerConfig } from "@/components/home/MeetTheMaker";
import { ProcessStack } from "@/components/home/ProcessStack";
import { StoriesSection } from "@/components/home/StoriesSection";
import { TestimonialsSection } from "@/components/home/TestimonialsSection";
import { InstagramStrip, type InstagramConfig } from "@/components/home/InstagramStrip";
import Link from "next/link";
import { io } from "next/cache";
import { SafeImage } from "@/components/ui/SafeImage";

export const instant = false;

const asRecord = (v: unknown): Record<string, unknown> =>
  v && typeof v === "object" && !Array.isArray(v) ? (v as Record<string, unknown>) : {};
const asString = (v: unknown): string => (typeof v === "string" ? v : "");
const asStringArray = (v: unknown): string[] =>
  Array.isArray(v) ? v.map(String).filter(Boolean) : [];
const safeHref = (value: string | null) => value && (/^\/(?!\/)/.test(value) || /^https?:\/\//i.test(value)) ? value : null;
const BUILT_IN_SECTIONS = new Set(["hero", "marquee", "story-chapters", "maker", "instagram", "announcement", "collections", "gift-finder", "discover", "process", "stories", "testimonials"]);
const DEFAULT_COLLECTIONS = [
  { slug: "flower-gifts", name: "Handmade Flower Gifts", description: "Crochet and pipe-cleaner blooms, arranged by hand for thoughtful gifting.", bannerUrl: "/Gemini_Generated_Image_8o94es8o94es8o94.jpeg" },
  { slug: "floral-keepsakes", name: "Floral Keepsakes", description: "Little handmade pieces and floral details to keep close.", bannerUrl: "/945399989_17897640810684316_3492362515782300320_n.webp" },
  { slug: "handmade-accessories", name: "Handmade Accessories", description: "Playful crochet creations and handmade accessories from our studio.", bannerUrl: "/Gemini_Generated_Image_5sghr55sghr55sgh.jpeg" },
];
const COLLECTION_IMAGES: Record<string, string> = {
  "flower-gifts": "/Gemini_Generated_Image_8o94es8o94es8o94.jpeg",
  "floral-keepsakes": "/945399989_17897640810684316_3492362515782300320_n.webp",
  "handmade-accessories": "/Gemini_Generated_Image_5sghr55sghr55sgh.jpeg",
};
const DEFAULT_HERO: HeroConfig = {
  eyebrow: "Handmade in Karachi · Made with love",
  titleA: "Small creations,",
  titleB: "big happiness.",
  subtitle: "Crochet keepsakes, floral gifts and thoughtful handmade details, crafted to make someone smile.",
  ctaPrimaryLabel: "Browse the catalog",
  ctaPrimaryHref: "/products",
  ctaSecondaryLabel: "Explore collections",
  ctaSecondaryHref: "/collections",
  images: ["/Gemini_Generated_Image_8o94es8o94es8o94.jpeg", "/945399989_17897640810684316_3492362515782300320_n.webp", "/Gemini_Generated_Image_5sghr55sghr55sgh.jpeg", "/945622771_17897640789684316_5497857199631668758_n.webp"],
  scrollLabel: "Scroll to find a handmade gift",
};

export default async function HomePage() {
  await io();
  const [dbProducts, collections, processSteps, testimonials, posts, sections, categories] =
    await Promise.all([
      prisma.product
        .findMany({
          where: { status: { in: ["PUBLISHED", "MADE_TO_ORDER"] } },
          include: { images: { orderBy: { sortOrder: "asc" } }, category: true, brand: true },
          orderBy: [{ isFeatured: "desc" }, { createdAt: "desc" }],
          take: 8,
        })
        .catch(() => []),
      getActiveCollections(8),
      getProcessSteps(),
      getTestimonials(4),
      getLatestPosts(3),
      getPageSections("home"),
      prisma.category.findMany({ where: { isActive: true }, orderBy: { sortOrder: "asc" }, select: { name: true, slug: true } }).catch(() => []),
    ]);

  const section = (key: string) =>
    sections.find((s) => s.sectionKey === key && s.isEnabled) ?? null;
  const configOf = (key: string) => asRecord(section(key)?.config);
  const contentOf = (key: string) => {
    const cfg = configOf(key);
    const defaults: Record<string, string> = key === "collections"
      ? { eyebrow: "Curated for you", title: "Little things to make a moment feel special.", ctaLabel: "Browse collections", ctaHref: "/collections" }
      : {};
    return {
      eyebrow: asString(cfg.eyebrow) || defaults.eyebrow || "",
      title: asString(cfg.title) || defaults.title || "",
      ctaLabel: asString(cfg.ctaLabel) || defaults.ctaLabel || "",
      ctaHref: safeHref(asString(cfg.ctaHref)) || defaults.ctaHref || "",
    };
  };

  const heroCfg = configOf("hero");
  const hero: HeroConfig = {
    ...DEFAULT_HERO,
    eyebrow: asString(heroCfg.eyebrow) || DEFAULT_HERO.eyebrow,
    titleA: asString(heroCfg.titleA) || DEFAULT_HERO.titleA,
    titleB: asString(heroCfg.titleB) || DEFAULT_HERO.titleB,
    subtitle: asString(heroCfg.subtitle) || DEFAULT_HERO.subtitle,
    ctaPrimaryLabel: asString(heroCfg.ctaPrimaryLabel) || DEFAULT_HERO.ctaPrimaryLabel,
    ctaPrimaryHref: safeHref(asString(heroCfg.ctaPrimaryHref)) || DEFAULT_HERO.ctaPrimaryHref,
    ctaSecondaryLabel: asString(heroCfg.ctaSecondaryLabel) || DEFAULT_HERO.ctaSecondaryLabel,
    ctaSecondaryHref: safeHref(asString(heroCfg.ctaSecondaryHref)) || DEFAULT_HERO.ctaSecondaryHref,
    images: asStringArray(heroCfg.images).length ? asStringArray(heroCfg.images) : DEFAULT_HERO.images,
    scrollLabel: asString(heroCfg.scrollLabel) || DEFAULT_HERO.scrollLabel,
  };

  const chaptersRaw = configOf("story-chapters").chapters;
  const chapters: StoryChapter[] = Array.isArray(chaptersRaw)
    ? chaptersRaw
        .map((c) => {
          const r = asRecord(c);
          return { num: asString(r.num), title: asString(r.title), desc: asString(r.desc) };
        })
        .filter((c) => c.title)
    : [];

  const makerCfg = configOf("maker");
  const maker: Partial<MakerConfig> = {
    scriptNote: asString(makerCfg.scriptNote) || undefined,
    title: asString(makerCfg.title) || undefined,
    body: asString(makerCfg.body) || undefined,
    signature: asString(makerCfg.signature) || undefined,
    ctaLabel: asString(makerCfg.ctaLabel) || undefined,
    ctaHref: asString(makerCfg.ctaHref) || undefined,
    images: asStringArray(makerCfg.images),
  };

  const marqueeWords = asStringArray(configOf("marquee").words);

  const igCfg = configOf("instagram");
  const instagram: Partial<InstagramConfig> = {
    handle: asString(igCfg.handle) || undefined,
    profileUrl: asString(igCfg.profileUrl) || undefined,
    tiles: asStringArray(igCfg.tiles),
  };

  const mappedProducts: DbProductCard[] = dbProducts.map((p) => ({
    id: p.id,
    slug: p.slug,
    title: p.title,
    shortDescription: p.shortDescription,
    basePrice: p.basePrice == null ? null : Number(p.basePrice),
    salePrice: p.salePrice ? Number(p.salePrice) : null,
    status: p.status,
    categoryName: p.category?.name ?? null,
    brandName: p.brand?.name ?? null,
    imageUrl: p.images[0]?.url ?? null,
    imageFilters: p.images[0] ? { brightness: p.images[0].brightness, contrast: p.images[0].contrast, saturation: p.images[0].saturation } : undefined,
  }));

  const homepageCollections = collections.length
    ? collections.map((collection) => ({ slug: collection.slug, name: collection.name, description: collection.description || "Handmade gifts and keepsakes from KPink Studio.", bannerUrl: collection.bannerUrl || COLLECTION_IMAGES[collection.slug] || DEFAULT_COLLECTIONS[0].bannerUrl, productCount: (collection as unknown as { _count?: { products: number } })._count?.products ?? 0 }))
    : DEFAULT_COLLECTIONS;

  return (
    <>
      <HeroSection config={hero} />
      <MarqueeStrip words={section("marquee") ? marqueeWords : undefined} />
      <StoryPinnedSection chapters={section("story-chapters") ? chapters : undefined} />
      <CollectionsHorizontal
        content={contentOf("collections")}
        collections={homepageCollections}
      />
      <GiftFinderSection products={mappedProducts} categories={categories} content={contentOf("gift-finder")} />
      <DiscoverGrid products={mappedProducts} content={contentOf("discover")} />
      <MeetTheMaker config={section("maker") ? maker : undefined} />
      <ProcessStack steps={processSteps} content={contentOf("process")} />
      <StoriesSection
        content={contentOf("stories")}
        posts={posts.map((p) => ({
          slug: p.slug,
          title: p.title,
          excerpt: p.excerpt,
          image: p.coverImageUrl,
          category: p.category,
        }))}
      />
      <TestimonialsSection
        content={contentOf("testimonials")}
        testimonials={testimonials.map((t) => ({
          quote: t.quote,
          name: t.customerName,
          city: t.roleOrCity,
          rating: t.rating,
        }))}
      />
      <InstagramStrip config={section("instagram") ? instagram : undefined} />
      {sections.filter((item) => item.pageKey === "home" && !BUILT_IN_SECTIONS.has(item.sectionKey)).map((item) => {
        const href = safeHref(item.ctaHref);
        return <section key={item.id} className="bg-[var(--cream)] px-6 py-20">
          <div className="mx-auto grid max-w-6xl items-center gap-8 md:grid-cols-2">
            <div>
              {item.title && <h2 className="font-display text-4xl font-medium text-[var(--maroon)]">{item.title}</h2>}
              {item.subtitle && <p className="mt-3 text-lg text-[var(--dark-brown)]">{item.subtitle}</p>}
              {item.body && <p className="mt-4 whitespace-pre-line text-sm leading-relaxed text-[var(--dark-brown)]/80">{item.body}</p>}
              {href && item.ctaLabel && <Link href={href} className="mt-6 inline-flex rounded-full bg-[var(--maroon)] px-5 py-3 text-sm font-semibold text-[var(--cream)]">{item.ctaLabel}</Link>}
            </div>
            {item.imageUrl && <div className="relative aspect-[4/3] overflow-hidden rounded-3xl bg-[var(--blush-pink)]/20"><SafeImage src={item.imageUrl} alt={item.title ?? ""} fill className="object-contain p-3" /></div>}
          </div>
        </section>;
      })}
    </>
  );
}

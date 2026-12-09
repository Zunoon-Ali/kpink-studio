import { prisma } from "@/lib/db/prisma";
import { HeroSection } from "@/components/home/HeroSection";
import { MarqueeStrip } from "@/components/home/MarqueeStrip";
import { StoryPinnedSection } from "@/components/home/StoryPinnedSection";
import { CollectionsHorizontal } from "@/components/home/CollectionsHorizontal";
import { GiftFinderSection } from "@/components/home/GiftFinderSection";
import { DiscoverGrid } from "@/components/home/DiscoverGrid";
import { MeetTheMaker } from "@/components/home/MeetTheMaker";
import { ProcessStack } from "@/components/home/ProcessStack";
import { StoriesSection } from "@/components/home/StoriesSection";
import { TestimonialsSection } from "@/components/home/TestimonialsSection";
import { InstagramStrip } from "@/components/home/InstagramStrip";

export const instant = false;

export default async function HomePage() {
  const dbProducts = await prisma.product
    .findMany({
      where: { status: { in: ["PUBLISHED", "MADE_TO_ORDER"] } },
      include: { images: { orderBy: { sortOrder: "asc" } }, category: true },
      orderBy: [{ isFeatured: "desc" }, { createdAt: "desc" }],
      take: 8,
    })
    .catch(() => []);

  const mappedProducts = dbProducts.map((p) => ({
    id: p.id,
    slug: p.slug,
    title: p.title,
    shortDescription: p.shortDescription,
    basePrice: Number(p.basePrice),
    salePrice: p.salePrice ? Number(p.salePrice) : null,
    status: p.status,
    categoryName: p.category?.name ?? null,
    imageUrl: p.images[0]?.url ?? null,
  }));

  return (
    <>
      <HeroSection />
      <MarqueeStrip />
      <StoryPinnedSection />
      <CollectionsHorizontal />
      <GiftFinderSection />
      <DiscoverGrid products={mappedProducts} />
      <MeetTheMaker />
      <ProcessStack />
      <StoriesSection />
      <TestimonialsSection />
      <InstagramStrip />
    </>
  );
}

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

export default function HomePage() {
  return (
    <>
      <HeroSection />
      <MarqueeStrip />
      <StoryPinnedSection />
      <CollectionsHorizontal />
      <GiftFinderSection />
      <DiscoverGrid />
      <MeetTheMaker />
      <ProcessStack />
      <StoriesSection />
      <TestimonialsSection />
      <InstagramStrip />
    </>
  );
}

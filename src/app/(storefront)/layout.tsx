import { Suspense } from "react";
import { AnnouncementMarquee } from "@/components/layout/AnnouncementMarquee";
import { Navbar, type NavLink } from "@/components/layout/Navbar";
import { CustomCursor } from "@/components/layout/CustomCursor";
import { PageLoader } from "@/components/layout/PageLoader";
import { CartDrawer } from "@/components/layout/CartDrawer";
import { Footer, type FooterLink, type FooterSocial } from "@/components/layout/Footer";
import { PromoModal } from "@/components/storefront/PromoModal";
import { getNavItems, getSocialLinks, getActivePopup, getPageSections } from "@/lib/cms";
import type { PopupCampaign } from "@prisma/client";
import { io } from "next/cache";

function StaticChrome({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-screen flex-col bg-[var(--cream)] text-[var(--dark-brown)]">
      <PageLoader />
      <CustomCursor />
      <Navbar links={[]} />
      <main className="flex-1 pt-20">{children}</main>
      <Footer />
      <CartDrawer />
    </div>
  );
}

async function DynamicChrome({ children }: { children: React.ReactNode }) {
  await io();
  const [headerNav, footerNav, socials, popup, sections] = await Promise.all([
    getNavItems("header"),
    getNavItems("footer"),
    getSocialLinks(),
    getActivePopup(),
    getPageSections("home"),
  ]);

  const navLinks: NavLink[] = headerNav.map((n) => ({ label: n.label, href: n.href }));
  const footerLinks: FooterLink[] = footerNav.map((n) => ({ label: n.label, href: n.href }));
  const footerSocials: FooterSocial[] = socials.map((s) => ({
    platform: s.platform,
    handle: s.handle,
    url: s.url,
  }));

  const announcementSection = sections.find((s) => s.sectionKey === "announcement");
  const cfg = (announcementSection?.config ?? {}) as Record<string, unknown>;
  const marqueeItems =
    Array.isArray(cfg.items) && cfg.items.length > 0
      ? cfg.items.map(String)
      : Array.isArray(cfg.words) && cfg.words.length > 0
        ? cfg.words.map(String)
        : [];

  return (
    <div className="flex min-h-screen flex-col bg-[var(--cream)] text-[var(--dark-brown)]">
      <PageLoader />
      <CustomCursor />
      <AnnouncementMarquee items={marqueeItems} />
      <Navbar links={navLinks} />
      <main className="flex-1 pt-20">{children}</main>
      <Footer links={footerLinks} socials={footerSocials} />
      <CartDrawer />
      <PromoModal campaign={popup as PopupCampaign | null} />
    </div>
  );
}

export default function StorefrontLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <Suspense fallback={<StaticChrome>{children}</StaticChrome>}>
      <DynamicChrome>{children}</DynamicChrome>
    </Suspense>
  );
}

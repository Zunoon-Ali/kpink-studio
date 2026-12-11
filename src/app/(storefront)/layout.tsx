import { Suspense } from "react";
import { Navbar, type NavLink } from "@/components/layout/Navbar";
import { CustomCursor } from "@/components/layout/CustomCursor";
import { PageLoader } from "@/components/layout/PageLoader";
import { CartDrawer } from "@/components/layout/CartDrawer";
import { Footer, type FooterLink, type FooterSocial } from "@/components/layout/Footer";
import { PromoModal } from "@/components/storefront/PromoModal";
import { getNavItems, getSocialLinks, getActivePopup } from "@/lib/cms";
import type { PopupCampaign } from "@prisma/client";
import { io } from "next/cache";

function StaticChrome({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-screen flex-col bg-[var(--cream)] text-[var(--dark-brown)]">
      <PageLoader />
      <CustomCursor />
      <Navbar links={[]} />
      <main className="storefront-main min-w-0 flex-1 pt-20">{children}</main>
      <Footer />
      <CartDrawer />
    </div>
  );
}

async function DynamicChrome({ children }: { children: React.ReactNode }) {
  await io();
  const [headerNav, footerNav, socials, popup] = await Promise.all([
    getNavItems("header"),
    getNavItems("footer"),
    getSocialLinks(),
    getActivePopup(),
  ]);

  const navLinks: NavLink[] = headerNav.map((n) => ({ label: n.label, href: n.href }));
  const footerLinks: FooterLink[] = footerNav.map((n) => ({ label: n.label, href: n.href }));
  const footerSocials: FooterSocial[] = socials.map((s) => ({
    platform: s.platform,
    handle: s.handle,
    url: s.url,
  }));

  return (
    <div className="flex min-h-screen flex-col bg-[var(--cream)] text-[var(--dark-brown)]">
      <PageLoader />
      <CustomCursor />
      <Navbar links={navLinks} />
      <main className="storefront-main min-w-0 flex-1 pt-20">{children}</main>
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

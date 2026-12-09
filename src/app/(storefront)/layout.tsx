import { AnnouncementMarquee } from "@/components/layout/AnnouncementMarquee";
import { Navbar } from "@/components/layout/Navbar";
import { CustomCursor } from "@/components/layout/CustomCursor";
import { PageLoader } from "@/components/layout/PageLoader";
import { CartDrawer } from "@/components/layout/CartDrawer";
import { Footer } from "@/components/layout/Footer";
import { PromoModal } from "@/components/storefront/PromoModal";

export default function StorefrontLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="flex min-h-screen flex-col bg-[var(--cream)] text-[var(--dark-brown)]">
      <PageLoader />
      <CustomCursor />
      <AnnouncementMarquee />
      <Navbar />
      <main className="flex-1 pt-20">{children}</main>
      <Footer />
      <CartDrawer />
      <PromoModal />
    </div>
  );
}

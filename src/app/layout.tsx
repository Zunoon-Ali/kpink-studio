import type { Metadata } from "next";
import { Playfair_Display, Plus_Jakarta_Sans } from "next/font/google";
import "./globals.css";
import { brandingService } from "@/services/branding.service";
import { CartProvider } from "@/providers/CartProvider";

export const instant = false;

const playfair = Playfair_Display({
  subsets: ["latin"],
  variable: "--font-heading",
  display: "swap",
});

const jakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  variable: "--font-body",
  display: "swap",
});

export async function generateMetadata(): Promise<Metadata> {
  const settings = await brandingService.getSettings();
  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";

  return {
    metadataBase: new URL(siteUrl),
    title: {
      default: `${settings.brandName} | Handmade Gifts & Floral Creations`,
      template: `%s | ${settings.brandName}`,
    },
    description: settings.brandStory,
    openGraph: {
      title: `${settings.brandName} | ${settings.tagline}`,
      description: settings.brandStory,
      type: "website",
      locale: "en_PK",
      siteName: settings.brandName,
    },
  };
}

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const settings = await brandingService.getSettings();

  return (
    <html lang="en" className={`${playfair.variable} ${jakarta.variable}`}>
      <body
        style={
          {
            "--kp-primary": settings.primaryColor,
            "--kp-soft-pink": settings.softPinkColor,
            "--kp-bg": settings.backgroundColor,
            "--kp-cream": settings.creamColor,
            "--kp-text": settings.textColor,
            "--kp-accent": settings.accentColor,
          } as React.CSSProperties
        }
        className="min-h-screen antialiased selection:bg-[var(--kp-soft-pink)] selection:text-[var(--kp-text)]"
      >
        <CartProvider>{children}</CartProvider>
      </body>
    </html>
  );
}

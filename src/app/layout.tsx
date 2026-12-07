import type { Metadata } from "next";
import { Playfair_Display, Plus_Jakarta_Sans } from "next/font/google";
import "./globals.css";
import { brandingService } from "@/services/branding.service";
import { CartProvider } from "@/providers/CartProvider";
import { getSiteUrl } from "@/lib/seo/site";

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
  const siteUrl = getSiteUrl();
  const story = settings.brandStory.replace(/\s+/g, " ").trim();
  const description = story.length > 160 ? `${story.slice(0, 157).trimEnd()}…` : story;
  const title = `${settings.brandName} | Handmade Flowers & Thoughtful Gifts`;

  return {
    metadataBase: siteUrl,
    title: {
      default: title,
      template: `%s | ${settings.brandName}`,
    },
    description,
    applicationName: settings.brandName,
    category: "shopping",
    keywords: [
      "handmade gifts Pakistan",
      "handmade flowers Karachi",
      "crochet gifts Pakistan",
      "personalized keepsakes",
      "K Pink Studio",
    ],
    authors: [{ name: settings.brandName }],
    creator: settings.brandName,
    publisher: settings.brandName,
    alternates: { canonical: "/" },
    icons: {
      icon: settings.faviconUrl || "/icon.svg",
      shortcut: settings.faviconUrl || "/icon.svg",
      apple: settings.faviconUrl || settings.logoUrl || "/logo.png",
    },
    robots: {
      index: true,
      follow: true,
      googleBot: {
        index: true,
        follow: true,
        "max-image-preview": "large",
        "max-snippet": -1,
        "max-video-preview": -1,
      },
    },
    openGraph: {
      title,
      description,
      type: "website",
      locale: "en_PK",
      siteName: settings.brandName,
      images: [{ url: "/opengraph-image", width: 1200, height: 630, alt: `${settings.brandName} handmade gifts` }],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: ["/opengraph-image"],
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

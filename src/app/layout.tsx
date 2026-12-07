import type { Metadata } from "next";
import { Fraunces, DM_Sans, Caveat } from "next/font/google";
import "./globals.css";
import { GsapProvider } from "@/providers/GsapProvider";
import { CartProvider } from "@/providers/CartProvider";

const fraunces = Fraunces({
  subsets: ["latin"],
  variable: "--font-fraunces",
  display: "swap",
});

const dmSans = DM_Sans({
  subsets: ["latin"],
  variable: "--font-dm-sans",
  display: "swap",
});

const caveat = Caveat({
  subsets: ["latin"],
  variable: "--font-caveat",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(
    process.env.NEXT_PUBLIC_SITE_URL || "https://kpink-studio.vercel.app"
  ),
  title: {
    default: "KPink Studio | Made with Love, Gifted with Meaning",
    template: "%s | KPink Studio",
  },
  description:
    "Handmade pipe-cleaner bouquets, crochet flowers, keepsakes, and thoughtful gifts crafted in Karachi, Pakistan.",
  openGraph: {
    title: "KPink Studio | Handmade in Karachi",
    description:
      "Each petal placed. Each ribbon tied. Each parcel packed just for you.",
    type: "website",
    locale: "en_PK",
    siteName: "KPink Studio",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${fraunces.variable} ${dmSans.variable} ${caveat.variable}`}
    >
      <body className="min-h-screen antialiased selection:bg-[var(--blush-pink)] selection:text-[var(--maroon)]">
        <CartProvider><GsapProvider>{children}</GsapProvider></CartProvider>
      </body>
    </html>
  );
}

import type { Metadata } from "next";
import { Suspense } from "react";
import Script from "next/script";
import { Fraunces, DM_Sans, Caveat, Playfair_Display, Plus_Jakarta_Sans } from "next/font/google";
import "./globals.css";
import { GsapProvider } from "@/providers/GsapProvider";
import { CartProvider } from "@/providers/CartProvider";
import { brandingService } from "@/services/branding.service";
import { themeCssVars, themeFromSettings } from "@/lib/theme";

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

const playfair = Playfair_Display({
  subsets: ["latin"],
  variable: "--font-playfair",
  display: "swap",
});

const jakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  variable: "--font-jakarta",
  display: "swap",
});

export const metadata: Metadata = {
  applicationName: "KPink Studio",
  metadataBase: new URL(
    process.env.NEXT_PUBLIC_SITE_URL || "https://kpink-studio.vercel.app"
  ),
  title: {
    default: "KPink Studio | Made with Love, Gifted with Meaning",
    template: "%s | KPink Studio",
  },
  icons: {
    icon: [
      { url: "/favicon.ico", type: "image/x-icon", sizes: "32x32" },
      { url: "/icons/favicon-32.png", type: "image/png", sizes: "32x32" },
      { url: "/icons/icon-192.png", type: "image/png", sizes: "192x192" },
    ],
    shortcut: "/favicon.ico",
    apple: "/icons/apple-touch-icon.png",
  },
  appleWebApp: { capable: true, title: "KPink Studio", statusBarStyle: "default" },
  description:
    "Handmade pipe-cleaner bouquets, crochet flowers, keepsakes, and thoughtful gifts crafted in Karachi, Pakistan.",
  openGraph: {
    title: "KPink Studio | Handmade in Karachi",
    description:
      "Each petal placed. Each ribbon tied. Each parcel packed just for you.",
    type: "website",
    locale: "en_PK",
    siteName: "KPink Studio",
    images: [{ url: "/logo.png", alt: "KPink Studio brand logo" }],
  },
};

async function ThemeInjector() {
  const settings = await brandingService.getSettings().catch(() => null);
  const themeCss = themeCssVars(themeFromSettings(settings));
  const customFonts = themeCss.match(/--font-[^;]+;/g)?.join("") ?? "";
  const lightColors = themeCss.replace(/--font-[^;]+;/g, "");
  return <style id="kpink-theme" dangerouslySetInnerHTML={{ __html: `:root{${customFonts}}:root:not(.dark){${lightColors}}:root.dark{${lightColors}--kp-bg:var(--kp-dark-bg);--page-bg:var(--kp-dark-bg);--kp-cream:var(--kp-dark-cream);--cream:var(--kp-dark-cream);--kp-soft-pink:var(--kp-dark-soft-pink);--kp-text:var(--kp-dark-text);--dark-brown:var(--kp-dark-text);--maroon:var(--kp-dark-text);--burgundy:var(--kp-dark-bg);--blush-pink:#f1c4d4;--rose-pink:#eea0bb;--hot-pink:#ffb0ca;--kp-accent:#ef9fbb;--gold:#dec27e;--gold-light:#f0dda9;--kp-card:var(--kp-dark-card);--kp-nav:var(--kp-dark-nav);--kp-footer:var(--kp-dark-footer);}` }} />;
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`${fraunces.variable} ${dmSans.variable} ${caveat.variable} ${playfair.variable} ${jakarta.variable}`}
    >
      <head>
        {process.env.NODE_ENV !== "production" && <Script id="dev-service-worker-cleanup" strategy="beforeInteractive" dangerouslySetInnerHTML={{ __html: `(function(){try{if('serviceWorker'in navigator){navigator.serviceWorker.getRegistrations().then(function(registrations){return Promise.all(registrations.map(function(registration){return registration.unregister()}))}).catch(function(){});}if('caches'in window){caches.keys().then(function(names){return Promise.all(names.filter(function(name){return name.indexOf('kpink-static-')===0}).map(function(name){return caches.delete(name)}))}).catch(function(){});}}catch(e){}})()` }} />}
        <Script id="kpink-theme-preference" strategy="beforeInteractive" dangerouslySetInnerHTML={{ __html: `(function(){try{var t=localStorage.getItem('kpink-theme');if(t==='dark'||(!t&&matchMedia('(prefers-color-scheme: dark)').matches))document.documentElement.classList.add('dark')}catch(e){}})()` }} />
        <Suspense fallback={null}>
          <ThemeInjector />
        </Suspense>
      </head>
      <body className="min-h-screen antialiased selection:bg-[var(--blush-pink)] selection:text-[var(--maroon)]">
        <CartProvider><GsapProvider>{children}</GsapProvider></CartProvider>
      </body>
    </html>
  );
}

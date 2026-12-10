import type { SiteSettings } from "@prisma/client";
import type { IBrandingService } from "@/contracts/services";
import { prisma } from "@/lib/db/prisma";
import { recordAuditLog } from "@/lib/security/audit";
import { cacheLife, cacheTag, io, revalidateTag } from "next/cache";

export function defaultSiteSettings(): SiteSettings {
  return {
    id: "default",
    brandName: "KPink Studio",
    tagline: "Made with Love, Gifted with Meaning.",
    logoUrl: null,
    faviconUrl: null,
    primaryColor: "#B18B68",
    softPinkColor: "#F1E8E2",
    backgroundColor: "#FAF8F3",
    creamColor: "#F0EEE7",
    textColor: "#2E2B27",
    accentColor: "#655248",
    headingFont: "Playfair Display",
    bodyFont: "Plus Jakarta Sans",
    contactEmail: "hello@kpinkstudio.com",
    contactPhone: null,
    locationText: "Karachi, Pakistan",
    brandStory:
      "KPink Studio is a creative gifting brand built around handmade inspiration, floral details, and meaningful little surprises.",
    footerText: "© 2026 KPink Studio · Handmade in Karachi",
    announcementText: "Handmade in Karachi · Made with Love, Gifted with Meaning.",
    announcementLink: "/collections",
    chatbotEnabled: true,
    chatbotWelcome:
      "Assalam-o-Alaikum! Welcome to KPink Studio. How can I help you find the perfect handmade gift today?",
    adsenseEnabled: false,
    adsenseClientId: null,
    goldColor: "#C9A24B",
    seoTitle: null,
    seoDescription: null,
    seoImageUrl: null,
    homepageSeededAt: null,
    storefrontSeededAt: null,
    updatedAt: new Date(),
  };
}

async function getCachedSiteSettings(): Promise<SiteSettings> {
  "use cache";
  cacheLife("max");
  cacheTag("site-settings");

  if (!process.env.DATABASE_URL) {
    return defaultSiteSettings();
  }
  const existing = await prisma.siteSettings.findUnique({
    where: { id: "default" },
  });
  return existing ?? defaultSiteSettings();
}

async function getSiteSettings(): Promise<SiteSettings> {
  await io();
  return getCachedSiteSettings();
}

export const brandingService: IBrandingService = {
  getSettings: getSiteSettings,

  async updateSettings(
    data: Partial<SiteSettings>,
    actorId: string
  ): Promise<SiteSettings> {
    const updated = await prisma.siteSettings.upsert({
      where: { id: "default" },
      update: data,
      create: {
        ...defaultSiteSettings(),
        ...data,
        id: "default",
      },
    });
    revalidateTag("site-settings", "max");
    await recordAuditLog({
      userId: actorId,
      action: "UPDATE_BRANDING",
      entity: "SiteSettings",
      entityId: "default",
      details: data as Record<string, unknown>,
    });
    return updated;
  },
};

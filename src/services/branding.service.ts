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
    primaryColor: "#986B5C",
    softPinkColor: "#E8DDD3",
    backgroundColor: "#F4EFE7",
    creamColor: "#FBF7EF",
    textColor: "#33252A",
    accentColor: "#512638",
    headingFont: "Fraunces",
    bodyFont: "DM Sans",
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
    darkBackgroundColor: "#21151D",
    darkCreamColor: "#2C1D27",
    darkSoftPinkColor: "#563345",
    darkTextColor: "#FFF2F5",
    buttonColor: "#512638",
    buttonTextColor: "#FFFFFF",
    buttonHoverColor: "#7A3A59",
    buttonHoverTextColor: "#FFFFFF",
    cardColor: "#FBF7EF",
    darkCardColor: "#30212B",
    navColor: "#FBF7EF",
    darkNavColor: "#2C1D27",
    footerColor: "#512638",
    darkFooterColor: "#21151D",
    baseFontSize: 16,
    headingFontWeight: 600,
    bodyFontWeight: 400,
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
    revalidateTag("site-settings", { expire: 0 });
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

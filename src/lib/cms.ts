import { cache } from "react";
import { prisma } from "@/lib/db/prisma";
import { brandingService } from "@/services/branding.service";
import type { PageSection, SiteSettings, SocialLink, NavigationItem, PopupCampaign, ProcessStep, Testimonial, Collection, BlogPost, Banner } from "@prisma/client";

export const getSettings = cache(async (): Promise<SiteSettings | null> => {
  try {
    return await brandingService.getSettings();
  } catch {
    return null;
  }
});

export const getPageSections = cache(async (pageKey = "home"): Promise<PageSection[]> => {
  try {
    return await prisma.pageSection.findMany({
      where: { pageKey, isEnabled: true },
      orderBy: { sortOrder: "asc" },
    });
  } catch {
    return [];
  }
});

export const getSection = cache(async (pageKey: string, sectionKey: string): Promise<PageSection | null> => {
  try {
    return await prisma.pageSection.findFirst({ where: { pageKey, sectionKey, isEnabled: true } });
  } catch {
    return null;
  }
});

export const getNavItems = cache(async (location: "header" | "footer"): Promise<NavigationItem[]> => {
  try {
    return await prisma.navigationItem.findMany({
      where: { location, isActive: true },
      orderBy: { sortOrder: "asc" },
    });
  } catch {
    return [];
  }
});

export const getSocialLinks = cache(async (): Promise<SocialLink[]> => {
  try {
    return await prisma.socialLink.findMany({ where: { isActive: true }, orderBy: { sortOrder: "asc" } });
  } catch {
    return [];
  }
});

export const getActivePopup = cache(async (): Promise<PopupCampaign | null> => {
  try {
    const now = new Date();
    return await prisma.popupCampaign.findFirst({
      where: {
        isActive: true,
        OR: [{ startsAt: null }, { startsAt: { lte: now } }],
        AND: [{ OR: [{ endsAt: null }, { endsAt: { gte: now } }] }],
      },
      orderBy: { sortOrder: "asc" },
    });
  } catch {
    return null;
  }
});

export const getProcessSteps = cache(async (): Promise<ProcessStep[]> => {
  try {
    return await prisma.processStep.findMany({ where: { isActive: true }, orderBy: { sortOrder: "asc" } });
  } catch {
    return [];
  }
});

export const getTestimonials = cache(async (take = 8): Promise<Testimonial[]> => {
  try {
    return await prisma.testimonial.findMany({
      where: { isPublished: true },
      orderBy: [{ isFeatured: "desc" }, { sortOrder: "asc" }, { createdAt: "desc" }],
      take,
    });
  } catch {
    return [];
  }
});

export const getActiveCollections = cache(async (take = 8): Promise<Collection[]> => {
  try {
    return await prisma.collection.findMany({
      where: { isActive: true },
      orderBy: [{ isFeatured: "desc" }, { sortOrder: "asc" }],
      take,
      include: { _count: { select: { products: true } } },
    });
  } catch {
    return [];
  }
});

export const getLatestPosts = cache(async (take = 3): Promise<BlogPost[]> => {
  try {
    return await prisma.blogPost.findMany({
      where: { isPublished: true },
      orderBy: { publishedAt: "desc" },
      take,
    });
  } catch {
    return [];
  }
});

export const getActiveBanners = cache(async (): Promise<Banner[]> => {
  try {
    const now = new Date();
    return await prisma.banner.findMany({
      where: {
        isActive: true,
        OR: [{ startsAt: null }, { startsAt: { lte: now } }],
        AND: [{ OR: [{ endsAt: null }, { endsAt: { gte: now } }] }],
      },
      orderBy: { sortOrder: "asc" },
    });
  } catch {
    return [];
  }
});

import { z } from "zod";

const slug = z
  .string()
  .min(2)
  .max(160)
  .regex(/^[a-z0-9-]+$/, "Slug must be lowercase letters, numbers and dashes");

const urlField = z.union([
  z.string().url(),
  z.string().regex(/^\/(?!\/)[^\s]*$/).refine((value) => !value.split("/").includes(".."), "Invalid local image path"),
  z.literal(""),
  z.null(),
]).optional();
const optionalDate = z
  .union([z.string().datetime(), z.string().date(), z.literal(""), z.null()])
  .optional()
  .transform((v) => {
    if (!v) return null;
    const d = new Date(v);
    return Number.isNaN(d.getTime()) ? null : d;
  });

export const categorySchema = z.object({
  name: z.string().min(2).max(120),
  slug,
  description: z.string().max(600).nullish(),
  imageUrl: urlField,
  sortOrder: z.coerce.number().int().min(0).default(0),
  isActive: z.boolean().default(true),
});

export const brandSchema = z.object({
  name: z.string().min(2).max(120),
  slug,
  description: z.string().max(1200).nullish(),
  logoUrl: urlField,
  bannerUrl: urlField,
  isActive: z.boolean().default(true),
  sortOrder: z.coerce.number().int().min(0).default(0),
  seoTitle: z.string().max(160).nullish(),
  seoDesc: z.string().max(320).nullish(),
});

export const collectionSchema = z.object({
  name: z.string().min(2).max(120),
  slug,
  description: z.string().max(600).nullish(),
  bannerUrl: urlField,
  isFeatured: z.boolean().default(false),
  isActive: z.boolean().default(true),
  sortOrder: z.coerce.number().int().min(0).default(0),
  seoTitle: z.string().max(160).nullish(),
  seoDesc: z.string().max(320).nullish(),
});

export const faqSchema = z.object({
  question: z.string().min(5).max(300),
  answer: z.string().min(5).max(4000),
  category: z.string().max(80).default("General"),
  sortOrder: z.coerce.number().int().min(0).default(0),
  isActive: z.boolean().default(true),
});

export const bannerSchema = z.object({
  title: z.string().min(2).max(160),
  description: z.string().max(400).nullish(),
  desktopUrl: z.string().min(1).max(1000),
  mobileUrl: z.string().max(1000).nullish(),
  ctaLabel: z.string().max(60).nullish(),
  ctaHref: z.string().max(500).nullish(),
  isActive: z.boolean().default(true),
  startsAt: optionalDate,
  endsAt: optionalDate,
  sortOrder: z.coerce.number().int().min(0).default(0),
});

export const navigationSchema = z.object({
  label: z.string().min(1).max(60),
  href: z.string().min(1).max(500),
  location: z.enum(["header", "footer"]).default("header"),
  sortOrder: z.coerce.number().int().min(0).default(0),
  isActive: z.boolean().default(true),
});

export const socialLinkSchema = z.object({
  platform: z.string().min(2).max(40),
  handle: z.string().min(1).max(80),
  url: z.string().url().max(500),
  isActive: z.boolean().default(true),
  sortOrder: z.coerce.number().int().min(0).default(0),
});

export const testimonialSchema = z.object({
  customerName: z.string().min(2).max(120),
  roleOrCity: z.string().max(120).nullish(),
  quote: z.string().min(10).max(2000),
  rating: z.coerce.number().int().min(1).max(5).default(5),
  isFeatured: z.boolean().default(true),
  isPublished: z.boolean().default(true),
  sortOrder: z.coerce.number().int().min(0).default(0),
});

export const processStepSchema = z.object({
  title: z.string().min(2).max(160),
  description: z.string().min(5).max(800),
  sortOrder: z.coerce.number().int().min(0).default(0),
  isActive: z.boolean().default(true),
});

export const popupSchema = z.object({
  title: z.string().min(2).max(160),
  description: z.string().max(800).nullish(),
  imageUrl: urlField,
  ctaLabel: z.string().max(60).nullish(),
  ctaHref: z.string().max(500).nullish(),
  couponCode: z.string().max(40).nullish(),
  delaySeconds: z.coerce.number().int().min(0).max(600).default(30),
  frequencyDays: z.coerce.number().int().min(0).max(365).default(7),
  isActive: z.boolean().default(true),
  startsAt: optionalDate,
  endsAt: optionalDate,
  sortOrder: z.coerce.number().int().min(0).default(0),
});

export const couponSchema = z.object({
  code: z.string().min(2).max(40).transform((v) => v.trim().toUpperCase()),
  description: z.string().max(240).nullish(),
  discountType: z.enum(["PERCENTAGE", "FIXED_AMOUNT", "FREE_DELIVERY"]),
  discountValue: z.coerce.number().nonnegative(),
  minOrderValue: z.coerce.number().nonnegative().nullish(),
  maxDiscount: z.coerce.number().nonnegative().nullish(),
  usageLimit: z.coerce.number().int().positive().nullish(),
  usedCount: z.coerce.number().int().nonnegative().optional(),
  perCustomerLimit: z.coerce.number().int().positive().default(1),
  startsAt: optionalDate,
  expiresAt: optionalDate,
  isActive: z.boolean().default(true),
});

export const bundleSchema = z.object({
  title: z.string().min(2).max(160),
  slug,
  description: z.string().min(5).max(2000),
  imageUrl: urlField,
  bundlePrice: z.coerce.number().nonnegative(),
  isActive: z.boolean().default(true),
  validFrom: optionalDate,
  validUntil: optionalDate,
  items: z
    .array(
      z.object({
        productId: z.string().min(1),
        quantity: z.coerce.number().int().min(1).max(50).default(1),
      })
    )
    .min(1, "A bundle needs at least one product")
    .max(20),
});

export const pageSectionSchema = z.object({
  pageKey: z.string().min(1).max(60).default("home"),
  sectionKey: z.string().min(1).max(60),
  title: z.string().max(200).nullish(),
  subtitle: z.string().max(400).nullish(),
  body: z.string().max(4000).nullish(),
  ctaLabel: z.string().max(60).nullish(),
  ctaHref: z.string().max(500).nullish(),
  imageUrl: urlField,
  config: z.record(z.string(), z.unknown()).optional(),
  sortOrder: z.coerce.number().int().min(0).default(0),
  isEnabled: z.boolean().default(true),
});

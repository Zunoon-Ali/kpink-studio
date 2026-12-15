import { z } from "zod";

export const loginSchema = z.object({
  email: z.string().email("Valid email is required"),
  password: z.string().min(6, "Password must be at least 6 characters"),
});

export const loginCodeSchema = z.object({
  code: z.string().regex(/^\d{6}$/, "Enter the six-digit email code"),
});

const costField = z.coerce.number().nonnegative().nullable().optional();
const optionalPriceField = z.preprocess(
  (value) => (value === "" || value == null ? null : value),
  z.coerce.number().nonnegative().nullable().optional()
);

export const productInputSchema = z.object({
  title: z.string().min(2).max(160),
  slug: z.string().min(2).max(160).regex(/^[a-z0-9-]+$/),
  sku: z.string().min(2).max(64),
  shortDescription: z.string().max(300).optional(),
  description: z.string().min(10),
  basePrice: optionalPriceField,
  salePrice: optionalPriceField,
  costPrice: costField,
  materialCost: costField,
  labourCost: costField,
  crafterCost: costField,
  wrappingCost: costField,
  packagingCost: costField,
  boxingCost: costField,
  additionalCost: costField,
  status: z.enum([
    "DRAFT",
    "CONCEPT",
    "COMING_SOON",
    "PUBLISHED",
    "MADE_TO_ORDER",
    "OUT_OF_STOCK",
    "ARCHIVED",
  ]),
  inventoryQty: z.coerce.number().int().nonnegative().default(0),
  isFeatured: z.boolean().default(false),
  isNewArrival: z.boolean().default(false),
  materials: z.string().max(300).optional(),
  categoryId: z.string().nullable().optional(),
  collectionId: z.string().nullable().optional(),
  brandId: z.string().nullable().optional(),
  seoTitle: z.string().max(160).optional(),
  seoDescription: z.string().max(320).optional(),
  imageUrl: z.union([z.string().url(), z.literal(""), z.string().startsWith("/")]).nullable().optional(),
  imageAlt: z.string().max(240).optional(),
  images: z
    .array(
      z.object({
        url: z.string().min(1).max(1000),
        altText: z.string().max(240).optional(),
        isPrimary: z.boolean().optional(),
        brightness: z.coerce.number().int().min(0).max(200).default(100),
        contrast: z.coerce.number().int().min(0).max(200).default(100),
        saturation: z.coerce.number().int().min(0).max(200).default(100),
      })
    )
    .max(4)
    .superRefine((images, ctx) => {
      const photoCount = images.filter((image) => !image.altText?.startsWith("[video]")).length;
      const videoCount = images.length - photoCount;
      if (photoCount > 3) ctx.addIssue({ code: z.ZodIssueCode.custom, message: "A product can have up to 3 photos." });
      if (videoCount > 1) ctx.addIssue({ code: z.ZodIssueCode.custom, message: "A product can have one video URL." });
    })
    .optional(),
  tags: z.array(z.string().max(40)).max(20).default([]),
});

export const createOrderSchema = z.object({
  idempotencyKey: z.string().max(100).optional(),
  customerName: z.string().min(2).max(120),
  customerEmail: z.string().email(),
  customerPhone: z.string().min(7).max(30),
  shippingAddress: z.string().min(5).max(500),
  city: z.string().min(2).max(80).default("Karachi"),
  notes: z.string().max(500).optional(),
  hearAboutUs: z.string().max(60).optional(),
  paymentMethod: z.enum(["COD", "BANK_TRANSFER"]).default("COD"),
  couponCode: z.string().max(40).optional(),
  items: z
    .array(
      z.object({
        productId: z.string().min(1),
        variantId: z.string().nullable().optional(),
        quantity: z.number().int().min(1).max(50),
        customization: z.string().max(300).nullable().optional(),
      })
    )
    .min(1, "Cart cannot be empty"),
});

export const couponInputSchema = z.object({
  code: z.string().min(2).max(40).transform((v) => v.trim().toUpperCase()),
  description: z.string().max(240).optional(),
  discountType: z.enum(["PERCENTAGE", "FIXED_AMOUNT", "FREE_DELIVERY"]),
  discountValue: z.coerce.number().nonnegative(),
  minOrderValue: z.coerce.number().nonnegative().nullable().optional(),
  maxDiscount: z.coerce.number().nonnegative().nullable().optional(),
  usageLimit: z.coerce.number().int().positive().nullable().optional(),
  perCustomerLimit: z.coerce.number().int().positive().default(1),
  isActive: z.boolean().default(true),
});

export const brandingUpdateSchema = z.object({
  brandName: z.string().min(2).max(80).optional(),
  tagline: z.string().max(200).optional(),
  primaryColor: z.string().regex(/^#[0-9A-Fa-f]{6}$/).optional(),
  softPinkColor: z.string().regex(/^#[0-9A-Fa-f]{6}$/).optional(),
  backgroundColor: z.string().regex(/^#[0-9A-Fa-f]{6}$/).optional(),
  creamColor: z.string().regex(/^#[0-9A-Fa-f]{6}$/).optional(),
  textColor: z.string().regex(/^#[0-9A-Fa-f]{6}$/).optional(),
  accentColor: z.string().regex(/^#[0-9A-Fa-f]{6}$/).optional(),
  contactEmail: z.string().email().optional(),
  contactPhone: z.string().max(30).nullable().optional(),
  locationText: z.string().max(120).optional(),
  brandStory: z.string().max(2000).optional(),
  footerText: z.string().max(200).optional(),
  announcementText: z.string().max(200).nullable().optional(),
  announcementLink: z.string().max(500).nullable().optional(),
  chatbotEnabled: z.boolean().optional(),
  chatbotWelcome: z.string().max(500).optional(),
  goldColor: z.string().regex(/^#[0-9A-Fa-f]{6}$/).optional(),
  darkBackgroundColor: z.string().regex(/^#[0-9A-Fa-f]{6}$/).optional(),
  darkCreamColor: z.string().regex(/^#[0-9A-Fa-f]{6}$/).optional(),
  darkSoftPinkColor: z.string().regex(/^#[0-9A-Fa-f]{6}$/).optional(),
  darkTextColor: z.string().regex(/^#[0-9A-Fa-f]{6}$/).optional(),
  buttonColor: z.string().regex(/^#[0-9A-Fa-f]{6}$/).optional(),
  buttonTextColor: z.string().regex(/^#[0-9A-Fa-f]{6}$/).optional(),
  buttonHoverColor: z.string().regex(/^#[0-9A-Fa-f]{6}$/).optional(),
  buttonHoverTextColor: z.string().regex(/^#[0-9A-Fa-f]{6}$/).optional(),
  cardColor: z.string().regex(/^#[0-9A-Fa-f]{6}$/).optional(),
  darkCardColor: z.string().regex(/^#[0-9A-Fa-f]{6}$/).optional(),
  navColor: z.string().regex(/^#[0-9A-Fa-f]{6}$/).optional(),
  darkNavColor: z.string().regex(/^#[0-9A-Fa-f]{6}$/).optional(),
  footerColor: z.string().regex(/^#[0-9A-Fa-f]{6}$/).optional(),
  darkFooterColor: z.string().regex(/^#[0-9A-Fa-f]{6}$/).optional(),
  baseFontSize: z.coerce.number().int().min(14).max(20).optional(),
  headingFontWeight: z.coerce.number().int().refine((v) => [400, 500, 600, 700, 800].includes(v)).optional(),
  bodyFontWeight: z.coerce.number().int().refine((v) => [300, 400, 500, 600, 700].includes(v)).optional(),
  headingFont: z.enum(["Fraunces", "Playfair Display"]).optional(),
  bodyFont: z.enum(["DM Sans", "Plus Jakarta Sans"]).optional(),
  seoTitle: z.string().max(160).nullable().optional(),
  seoDescription: z.string().max(320).nullable().optional(),
  seoImageUrl: z.string().max(1000).nullable().optional(),
});

export const chatbotRequestSchema = z.object({
    message: z.string().trim().min(1).max(700),
});

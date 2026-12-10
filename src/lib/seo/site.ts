export const SOCIAL_LINKS = [
  { name: "Instagram", url: "https://www.instagram.com/kpinkstudioo/" },
  { name: "TikTok", url: "https://www.tiktok.com/@kpinkstudio20" },
  { name: "Facebook", url: "https://www.facebook.com/share/1CKHgdDXXY/" },
  { name: "WhatsApp Channel", url: "https://whatsapp.com/channel/0029Vb9pr0PFcowCoSaKxM1U" },
] as const;

export function getSiteUrl(): URL {
  return new URL(process.env.NEXT_PUBLIC_SITE_URL || "https://kpink-studio.vercel.app");
}

export function absoluteSiteUrl(path: string): string {
  return new URL(path, getSiteUrl()).toString();
}

export function metaDescription(value: string, limit = 160): string {
  const normalized = value.replace(/\s+/g, " ").trim();
  return normalized.length > limit ? `${normalized.slice(0, limit - 1).trimEnd()}…` : normalized;
}

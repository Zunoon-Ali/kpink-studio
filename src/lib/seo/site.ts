export const SOCIAL_LINKS = [
  { name: "Instagram", url: "https://www.instagram.com/kpinkstudioo/" },
  { name: "TikTok", url: "https://www.tiktok.com/@kpinkstudio?is_from_webapp=1&sender_device=pc" },
  { name: "Facebook", url: "https://www.facebook.com/share/1CKHgdDXXY/" },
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

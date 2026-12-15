import type { SiteSettings } from "@prisma/client";

/**
 * Maps persisted SiteSettings onto the storefront's CSS custom properties.
 * Colors are validated as #RRGGBB upstream; font choices are allowlisted so
 * no arbitrary CSS can be injected.
 */

export const HEADING_FONTS = ["Fraunces", "Playfair Display"] as const;
export const BODY_FONTS = ["DM Sans", "Plus Jakarta Sans"] as const;
export const SCRIPT_FONT = "Caveat";

export type HeadingFont = (typeof HEADING_FONTS)[number];
export type BodyFont = (typeof BODY_FONTS)[number];

const FONT_STACKS: Record<string, string> = {
  Fraunces: "var(--font-fraunces), Georgia, serif",
  "Playfair Display": "var(--font-playfair), Georgia, serif",
  "DM Sans": "var(--font-dm-sans), system-ui, sans-serif",
  "Plus Jakarta Sans": "var(--font-jakarta), system-ui, sans-serif",
  Caveat: "var(--font-caveat), cursive",
};

function hexToRgb(hex: string): [number, number, number] | null {
  const m = /^#?([0-9a-fA-F]{6})$/.exec(hex.trim());
  if (!m) return null;
  const n = parseInt(m[1], 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}

export function shade(hex: string, amount: number): string {
  // amount -100 (black) .. +100 (white)
  const rgb = hexToRgb(hex);
  if (!rgb) return hex;
  const t = amount < 0 ? 0 : 255;
  const p = Math.min(Math.abs(amount), 100) / 100;
  const c = rgb.map((v) => Math.round((t - v) * p + v));
  return `#${c.map((v) => v.toString(16).padStart(2, "0")).join("")}`;
}

function safeHex(value: string | null | undefined, fallback: string): string {
  return value && /^#[0-9a-fA-F]{6}$/.test(value) ? value : fallback;
}

export interface ThemeTokens {
  vars: Record<string, string>;
  headingFont: HeadingFont;
  bodyFont: BodyFont;
}

export function themeFromSettings(s: SiteSettings | null): ThemeTokens {
  const primary = safeHex(s?.primaryColor, "#986B5C");
  const softPink = safeHex(s?.softPinkColor, "#E8DDD3");
  const background = safeHex(s?.backgroundColor, "#F4EFE7");
  const cream = safeHex(s?.creamColor, "#FBF7EF");
  const text = safeHex(s?.textColor, "#33252A");
  const accent = safeHex(s?.accentColor, "#512638");
  const gold = safeHex(s?.goldColor, "#A98852");

  const headingFont = (HEADING_FONTS as readonly string[]).includes(s?.headingFont ?? "")
    ? (s!.headingFont as HeadingFont)
    : "Fraunces";
  const bodyFont = (BODY_FONTS as readonly string[]).includes(s?.bodyFont ?? "")
    ? (s!.bodyFont as BodyFont)
    : "DM Sans";

  return {
    headingFont,
    bodyFont,
    vars: {
      "--blush-pink": softPink,
      "--rose-pink": primary,
      "--hot-pink": shade(primary, -12),
      "--maroon": accent,
      "--burgundy": shade(accent, -18),
      "--dark-brown": text,
      "--cream": cream,
      "--page-bg": background,
      "--gold": gold,
      "--gold-light": shade(gold, 32),
      "--black": "#120a0c",
      "--font-heading": FONT_STACKS[headingFont],
      "--font-body": FONT_STACKS[bodyFont],
      "--font-script": FONT_STACKS[SCRIPT_FONT],
      "--kp-dark-bg": safeHex(s?.darkBackgroundColor, "#21151D"),
      "--kp-dark-cream": safeHex(s?.darkCreamColor, "#2C1D27"),
      "--kp-dark-soft-pink": safeHex(s?.darkSoftPinkColor, "#563345"),
      "--kp-dark-text": safeHex(s?.darkTextColor, "#FFF2F5"),
      "--kp-button": safeHex(s?.buttonColor, accent),
      "--kp-button-text": safeHex(s?.buttonTextColor, "#FFFFFF"),
      "--kp-button-hover": safeHex(s?.buttonHoverColor, "#7A3A59"),
      "--kp-button-hover-text": safeHex(s?.buttonHoverTextColor, "#FFFFFF"),
      "--kp-card": safeHex(s?.cardColor, cream),
      "--kp-dark-card": safeHex(s?.darkCardColor, "#30212B"),
      "--kp-nav": safeHex(s?.navColor, cream),
      "--kp-dark-nav": safeHex(s?.darkNavColor, "#2C1D27"),
      "--kp-footer": safeHex(s?.footerColor, accent),
      "--kp-dark-footer": safeHex(s?.darkFooterColor, "#21151D"),
      "--kp-base-font-size": `${Math.min(20, Math.max(14, s?.baseFontSize ?? 16))}px`,
      "--kp-heading-weight": `${[400, 500, 600, 700, 800].includes(s?.headingFontWeight ?? 600) ? s?.headingFontWeight : 600}`,
      "--kp-body-weight": `${[300, 400, 500, 600, 700].includes(s?.bodyFontWeight ?? 400) ? s?.bodyFontWeight : 400}`,
    },
  };
}

export function themeCssVars(theme: ThemeTokens): string {
  return Object.entries(theme.vars)
    .map(([k, v]) => `${k}:${v};`)
    .join("");
}

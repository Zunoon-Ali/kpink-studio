function getSiteOrigin(requestUrl: string): string {
  const fallback = new URL(requestUrl).origin;
  const configured = process.env.NEXT_PUBLIC_SITE_URL?.trim();

  try {
    const site = new URL(configured || fallback);
    if (process.env.NODE_ENV === "production" && site.protocol !== "https:") {
      site.protocol = "https:";
    }
    return site.origin;
  } catch {
    const site = new URL(fallback);
    if (process.env.NODE_ENV === "production") site.protocol = "https:";
    return site.origin;
  }
}

export function getGoogleBaseUrl(requestUrl: string): string {
  return getSiteOrigin(requestUrl);
}

export function getGoogleRedirectUri(requestUrl: string): string {
  const origin = getSiteOrigin(requestUrl);
  const configured = process.env.GOOGLE_REDIRECT_URI?.trim();

  if (configured) {
    try {
      const candidate = new URL(configured);
      const canonical = new URL(origin);
      if (process.env.NODE_ENV === "production") {
        candidate.protocol = "https:";
      }
      if (candidate.origin === canonical.origin && candidate.pathname === "/api/auth/google/callback") {
        return candidate.toString();
      }
    } catch {
      // Fall back to the canonical site origin if an override is malformed.
    }
  }

  return new URL("/api/auth/google/callback", origin).toString();
}

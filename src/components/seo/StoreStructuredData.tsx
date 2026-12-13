import { absoluteSiteUrl, SOCIAL_LINKS } from "@/lib/seo/site";

export function StoreStructuredData({
  brandName,
  description,
  logoUrl,
}: {
  brandName: string;
  description: string;
  logoUrl: string | null;
}) {
  const structuredData = {
    "@context": "https://schema.org",
    "@type": "OnlineStore",
    name: brandName,
    description,
    url: absoluteSiteUrl("/"),
    logo: logoUrl ? new URL(logoUrl, absoluteSiteUrl("/")).toString() : absoluteSiteUrl("/logo.png"),
    image: absoluteSiteUrl("/opengraph-image"),
    sameAs: SOCIAL_LINKS.map((social) => social.url),
    areaServed: { "@type": "Country", name: "Pakistan" },
    contactPoint: { "@type": "ContactPoint", telephone: "+923333183167", contactType: "customer service", availableLanguage: ["English", "Urdu"] },
  };

  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData).replace(/</g, "\\u003c") }}
    />
  );
}

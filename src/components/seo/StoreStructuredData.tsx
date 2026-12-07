import { absoluteSiteUrl, SOCIAL_LINKS } from "@/lib/seo/site";

export function StoreStructuredData({
  brandName,
  description,
  contactEmail,
  logoUrl,
}: {
  brandName: string;
  description: string;
  contactEmail: string | null;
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
    ...(contactEmail
      ? { contactPoint: { "@type": "ContactPoint", email: contactEmail, contactType: "customer service" } }
      : {}),
  };

  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData).replace(/</g, "\\u003c") }}
    />
  );
}

import Link from "next/link";
import { ArrowUpRight, Flower2 } from "lucide-react";
import { SOCIAL_LINKS } from "@/lib/seo/site";

interface FooterProps {
  brandName: string;
  tagline: string;
  locationText: string;
  footerText: string;
}

function SocialGlyph({ name }: { name: string }) {
  if (name === "Instagram") {
    return <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" aria-hidden="true"><rect x="3.2" y="3.2" width="17.6" height="17.6" rx="5" /><circle cx="12" cy="12" r="4" /><circle cx="17.8" cy="6.5" r=".8" fill="currentColor" stroke="none" /></svg>;
  }
  if (name === "Facebook") {
    return <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M13.4 21v-8h2.7l.4-3.1h-3.1v-2c0-.9.3-1.5 1.6-1.5h1.7V3.6c-.3 0-1.3-.1-2.5-.1-2.5 0-4.2 1.5-4.2 4.3v2.1H7.2V13H10v8h3.4Z" /></svg>;
  }
  return <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M19.6 8.1a6.8 6.8 0 0 1-4.2-1.5v7.2a5.4 5.4 0 1 1-4.7-5.3v3.3a2.2 2.2 0 1 0 1.5 2.1V2.8h3.2c.2 2.5 1.7 4.4 4.2 5v.3Z" /></svg>;
}

export function StorefrontFooter({ brandName, tagline, locationText, footerText }: FooterProps) {
  return (
    <footer className="store-footer">
      <div className="footer-main">
        <div className="footer-brand">
          <Link href="/" className="footer-brand-name"><Flower2 size={19} />{brandName}</Link>
          <p>{tagline}</p>
          <span>{locationText}</span>
        </div>
        <div className="footer-links">
          <p className="footer-label">Come on in</p>
          <Link href="/products">Shop all</Link>
          <Link href="/collections">Collections</Link>
          <Link href="/about">Our story</Link>
          <Link href="/contact">Contact us</Link>
        </div>
        <div className="footer-links">
          <p className="footer-label">The helpful bits</p>
          <Link href="/order-tracking">Track an order</Link>
          <Link href="/faq">FAQs</Link>
          <Link href="/shipping-policy">Shipping</Link>
          <Link href="/refund-policy">Returns</Link>
        </div>
        <div className="footer-socials">
          <p className="footer-label">A little more lovely</p>
          <div className="footer-social-list">
            {SOCIAL_LINKS.map((social) => {
              return (
                <a key={social.name} href={social.url} target="_blank" rel="noopener noreferrer" aria-label={`Follow K Pink Studio on ${social.name}`}>
                  <SocialGlyph name={social.name} />
                  <span>{social.name}</span>
                  <ArrowUpRight size={13} aria-hidden="true" />
                </a>
              );
            })}
          </div>
        </div>
      </div>
      <div className="footer-bottom"><span>{footerText}</span><div><Link href="/privacy-policy">Privacy</Link><Link href="/terms">Terms</Link></div></div>
    </footer>
  );
}

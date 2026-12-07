import Link from "next/link";
import { ArrowUpRight, Flower2 } from "lucide-react";

interface FooterProps {
  brandName: string;
  tagline: string;
  locationText: string;
  footerText: string;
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
        <a href="https://www.instagram.com/kpinkstudioo/" target="_blank" rel="noopener noreferrer" className="footer-social">
          A little more lovely <ArrowUpRight size={17} />
        </a>
      </div>
      <div className="footer-bottom"><span>{footerText}</span><div><Link href="/privacy-policy">Privacy</Link><Link href="/terms">Terms</Link></div></div>
    </footer>
  );
}

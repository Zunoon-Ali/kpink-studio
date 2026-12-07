"use client";

import Link from "next/link";
import { Flower2 } from "lucide-react";
import { useState } from "react";

export function Footer() {
  const [email, setEmail] = useState("");
  const [joined, setJoined] = useState(false);

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  return (
    <footer className="bg-[var(--burgundy)] text-[var(--cream)]">
      <div className="mx-auto max-w-7xl px-6 pt-20 pb-12">
        <div className="grid gap-12 border-b border-[var(--gold)]/25 pb-16 lg:grid-cols-2">
          <div>
            <p className="font-script text-2xl text-[var(--blush-pink)]">
              Get first look at new blooms
            </p>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (email.trim()) {
                  setJoined(true);
                  setEmail("");
                }
              }}
              className="mt-4 flex max-w-md items-center gap-2 rounded-full border border-[var(--gold)]/40 bg-white/10 p-1.5"
            >
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="your@email.com"
                className="flex-1 bg-transparent px-4 py-2 text-sm text-[var(--cream)] placeholder:text-[var(--cream)]/50 outline-none"
              />
              <button
                type="submit"
                className="rounded-full bg-[var(--rose-pink)] px-5 py-2 text-xs font-semibold text-[var(--black)] hover:bg-[var(--blush-pink)]"
              >
                {joined ? "Joined!" : "Join"}
              </button>
            </form>
          </div>

          <div className="grid grid-cols-2 gap-8 sm:grid-cols-3">
            <div>
              <h3 className="text-xs font-semibold uppercase tracking-[0.2em] text-[var(--gold-light)]">
                Come on in
              </h3>
              <ul className="mt-4 space-y-2.5 text-sm text-[var(--cream)]/80">
                <li><Link href="/products" className="hover:text-[var(--blush-pink)]">Shop all</Link></li>
                <li><Link href="/collections" className="hover:text-[var(--blush-pink)]">Collections</Link></li>
                <li><Link href="/about" className="hover:text-[var(--blush-pink)]">Our story</Link></li>
                <li><Link href="/contact" className="hover:text-[var(--blush-pink)]">Contact</Link></li>
              </ul>
            </div>

            <div>
              <h3 className="text-xs font-semibold uppercase tracking-[0.2em] text-[var(--gold-light)]">
                The helpful bits
              </h3>
              <ul className="mt-4 space-y-2.5 text-sm text-[var(--cream)]/80">
                <li><Link href="/order-tracking" className="hover:text-[var(--blush-pink)]">Track an order</Link></li>
                <li><Link href="/faq" className="hover:text-[var(--blush-pink)]">FAQs</Link></li>
                <li><Link href="/shipping-policy" className="hover:text-[var(--blush-pink)]">Shipping</Link></li>
                <li><Link href="/refund-policy" className="hover:text-[var(--blush-pink)]">Returns</Link></li>
              </ul>
            </div>

            <div>
              <h3 className="text-xs font-semibold uppercase tracking-[0.2em] text-[var(--gold-light)]">
                A little more lovely
              </h3>
              <ul className="mt-4 space-y-2.5 text-sm text-[var(--cream)]/80">
                <li>
                  <a href="https://www.instagram.com/kpinkstudioo/" target="_blank" rel="noopener noreferrer" className="hover:text-[var(--blush-pink)]">
                    Instagram
                  </a>
                </li>
                <li>
                  <a href="https://www.tiktok.com/@kpinkstudio" target="_blank" rel="noopener noreferrer" className="hover:text-[var(--blush-pink)]">
                    TikTok
                  </a>
                </li>
                <li>
                  <a href="https://www.facebook.com/share/1CKHgdDXXY/" target="_blank" rel="noopener noreferrer" className="hover:text-[var(--blush-pink)]">
                    Facebook
                  </a>
                </li>
              </ul>
            </div>
          </div>
        </div>

        <div className="py-10 text-center">
          <p className="font-display text-[13vw] font-semibold leading-none tracking-tight text-[var(--blush-pink)]/90 sm:text-[10vw]">
            KPink Studio
          </p>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-4 border-t border-[var(--gold)]/20 pt-6 text-xs text-[var(--cream)]/70">
          <p>© 2026 KPink Studio · Handmade in Karachi</p>
          <div className="flex items-center gap-5">
            <Link href="/privacy-policy" className="hover:text-[var(--cream)]">Privacy</Link>
            <Link href="/terms" className="hover:text-[var(--cream)]">Terms</Link>
            <button
              type="button"
              onClick={scrollToTop}
              className="inline-flex items-center gap-1.5 rounded-full border border-[var(--gold)]/40 px-3 py-1 text-[var(--gold-light)] hover:bg-white/10"
            >
              <Flower2 className="h-3.5 w-3.5" /> Back to top
            </button>
          </div>
        </div>
      </div>
    </footer>
  );
}

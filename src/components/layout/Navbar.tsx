"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { Logo } from "@/components/brand/Logo";
import { useCartStore } from "@/store/cartStore";
import { Search, ShoppingBag, Menu, X } from "lucide-react";
import { GlobalSearchPanel } from "@/components/layout/GlobalSearchPanel";
import { ThemeToggle } from "@/components/layout/ThemeToggle";

export interface NavLink {
  label: string;
  href: string;
}

export function Navbar({ links }: { links?: NavLink[] }) {
  const navLinks = links ?? [];
  const items = useCartStore((s) => s.items);
  const openDrawer = useCartStore((s) => s.openDrawer);
  const count = items.reduce((sum, i) => sum + i.quantity, 0);

  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const badgeRef = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const onScroll = () => {
      setScrolled(window.scrollY > 40);
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    if (count > 0 && badgeRef.current) {
      gsap.fromTo(badgeRef.current, { scale: 1.45 }, { scale: 1, duration: 0.4, ease: "back.out(2)" });
    }
  }, [count]);

  return (
    <>
      <header
        className={`fixed left-0 right-0 top-0 z-40 transition-all duration-300 ${
          "translate-y-0 opacity-100"
        }`}
      >
        <div
          className={`mx-auto flex max-w-6xl items-center justify-between px-5 py-3 transition-all duration-300 ${
            scrolled
              ? "mt-2 rounded-full border border-[var(--gold)]/40 bg-[var(--cream)]/98 shadow-lg backdrop-blur-md"
              : "border-b border-[var(--gold)]/25 bg-[var(--cream)]/95 shadow-sm backdrop-blur-md"
          }`}
        >
          <Link href="/" aria-label="KPink Studio Home">
            <Logo variant="cream" showTagline />
          </Link>

          <nav className="hidden items-center gap-8 md:flex" aria-label="Main navigation">
            {navLinks.map((l) => (
              <Link
                key={l.href + l.label}
                href={l.href}
                className="text-sm font-semibold tracking-wide text-[var(--dark-brown)] transition-colors hover:text-[var(--hot-pink)]"
              >
                {l.label}
              </Link>
            ))}
          </nav>

          <div className="flex items-center gap-2 sm:gap-3">
            <ThemeToggle className="h-9 w-9" />
            <button type="button" onClick={() => setSearchOpen((open) => !open)} aria-expanded={searchOpen} aria-label={searchOpen ? "Close search" : "Search products and collections"}
              className="flex h-10 w-10 items-center justify-center rounded-full border border-[var(--gold)]/40 bg-[var(--cream)] text-[var(--maroon)] transition-transform hover:scale-105">
              <Search className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={openDrawer}
              aria-label={`Open shopping bag (${count} items)`}
              className="relative flex h-10 w-10 items-center justify-center rounded-full border border-[var(--gold)]/40 bg-[var(--cream)] text-[var(--maroon)] transition-transform hover:scale-105"
            >
              <ShoppingBag className="h-4 w-4" />
              {count > 0 && (
                <span
                  ref={badgeRef}
                  className="absolute -right-1 -top-1 flex h-5 w-5 items-center justify-center rounded-full bg-[var(--hot-pink)] text-[10px] font-bold text-white"
                >
                  {count}
                </span>
              )}
            </button>

            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              aria-label="Open menu"
              className="flex h-10 w-10 items-center justify-center rounded-full border border-[var(--gold)]/40 bg-[var(--cream)] text-[var(--maroon)] md:hidden"
            >
              <Menu className="h-5 w-5" />
            </button>
          </div>
        </div>
      </header>

      {searchOpen && <GlobalSearchPanel onClose={() => setSearchOpen(false)} />}

      {mobileOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Mobile navigation"
          className="fixed inset-0 z-50 flex flex-col justify-between bg-[var(--maroon)] p-8 text-[var(--cream)]"
        >
          <div className="flex items-center justify-between">
            <Logo variant="maroon" />
            <button
              type="button"
              onClick={() => setMobileOpen(false)}
              aria-label="Close menu"
              className="rounded-full border border-[var(--gold)]/40 p-2"
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          <nav className="flex flex-col gap-6">
            {navLinks.map((l) => (
              <Link
                key={l.href + l.label}
                href={l.href}
                onClick={() => setMobileOpen(false)}
                className="font-display text-4xl font-medium hover:text-[var(--blush-pink)]"
              >
                {l.label}
              </Link>
            ))}
          </nav>

          <p className="text-xs uppercase tracking-[0.2em] text-[var(--gold-light)]">
            Handmade in Karachi · Made with Love
          </p>
        </div>
      )}
    </>
  );
}

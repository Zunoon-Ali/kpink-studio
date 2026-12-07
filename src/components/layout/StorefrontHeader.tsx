"use client";

import Link from "next/link";
import Image from "next/image";
import { ArrowRight, Menu, Search, ShoppingBag, X } from "lucide-react";
import { useState } from "react";
import { useCart } from "@/providers/CartProvider";

interface HeaderProps {
  brandName: string;
  announcementText?: string | null;
  announcementLink?: string | null;
}

const NAV_LINKS = [
  { label: "Shop all", href: "/products" },
  { label: "Collections", href: "/collections" },
  { label: "Our story", href: "/about" },
];

export function StorefrontHeader({ brandName, announcementText, announcementLink }: HeaderProps) {
  const { totalItems } = useCart();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);

  return (
    <header className="store-header">
      {announcementText && (
        <div className="announcement-bar">
          {announcementLink ? <Link href={announcementLink}>{announcementText}<ArrowRight size={13} /></Link> : announcementText}
        </div>
      )}
      <div className="store-header-main">
        <button type="button" onClick={() => setMobileOpen((open) => !open)} aria-expanded={mobileOpen} aria-label={mobileOpen ? "Close menu" : "Open menu"} className="icon-button mobile-menu-button">
          {mobileOpen ? <X size={21} /> : <Menu size={21} />}
        </button>
        <Link href="/" className="brand-lockup" aria-label={`${brandName} home`}>
          <Image src="/logo.png" alt="" width={52} height={52} className="brand-logo-image" />
          <span className="brand-name">{brandName}<small>Handmade with love</small></span>
        </Link>
        <nav className="desktop-nav" aria-label="Main navigation">
          {NAV_LINKS.map((item) => (
            <Link key={item.href} href={item.href}>
              {item.label}
            </Link>
          ))}
        </nav>
        <div className="header-actions">
          <button type="button" aria-label={searchOpen ? "Close search" : "Search the shop"} aria-expanded={searchOpen} onClick={() => setSearchOpen((open) => !open)} className="icon-button"><Search size={19} /></button>
          <Link href="/cart" aria-label={`Shopping bag, ${totalItems} items`} className="bag-button">
            <ShoppingBag size={19} /> <span>Bag</span>
            <span className="bag-count">{totalItems}</span>
          </Link>
        </div>
      </div>
      {searchOpen && <form action="/products" method="GET" className="header-search-form"><Search size={18} aria-hidden="true" /><label className="sr-only" htmlFor="store-search">Search handmade gifts</label><input id="store-search" type="search" name="q" placeholder="What lovely thing are you looking for?" maxLength={120} autoFocus /><button type="submit">Search <ArrowRight size={15} /></button><button type="button" onClick={() => setSearchOpen(false)} aria-label="Close search" className="search-close"><X size={17} /></button></form>}
      {mobileOpen && (
        <nav className="mobile-nav" aria-label="Mobile navigation">
          {NAV_LINKS.map((item) => (
            <Link key={item.href} href={item.href} onClick={() => setMobileOpen(false)}>
              {item.label}<ArrowRight size={16} />
            </Link>
          ))}
          <Link href="/contact" onClick={() => setMobileOpen(false)}>Get in touch<ArrowRight size={16} /></Link>
        </nav>
      )}
    </header>
  );
}

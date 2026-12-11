import Image from "next/image";
import Link from "next/link";
import type { Metadata } from "next";
import { Camera, Sparkles } from "lucide-react";
import { brandingService } from "@/services/branding.service";
import { getPageSections } from "@/lib/cms";
import { SafeImage } from "@/components/ui/SafeImage";
import { ScrollReveal } from "@/components/ui/ScrollReveal";

export const instant = false;
export const metadata: Metadata = {
  title: "Our Story",
  description: "Meet the heart behind KPink Studio: considered handmade flowers, crochet keepsakes and memorable gifts made in Karachi.",
  alternates: { canonical: "/about" },
};

export default async function AboutPage() {
  const [settings, sections] = await Promise.all([brandingService.getSettings(), getPageSections("about")]);
  const brandLogo = settings.logoUrl || "/logo.png";
  return <article className="kp-story-page">
    <header className="kp-story-hero">
      <div className="kp-story-hero-art"><SafeImage src="/Gemini_Generated_Image_8o94es8o94es8o94 (1).jpeg" alt="A handmade flower arrangement from KPink Studio" fill priority sizes="(max-width: 900px) 100vw, 52vw" className="object-cover"/><div className="kp-story-image-shade"/></div>
      <div className="kp-story-hero-copy">
        <div className="kp-story-brand-mark"><Image src={brandLogo} alt={`${settings.brandName} logo`} width={70} height={70} className="h-16 w-16 rounded-full border border-[var(--gold)]/60 bg-[var(--cream)] object-contain p-1.5 shadow-lg"/><span className="kp-story-kicker">A Karachi handmade studio</span></div>
        <p className="kp-story-overline">{settings.tagline}</p>
        <h1>Small details.<br/><em>Deeply felt.</em></h1>
        <p className="kp-story-lede">{settings.brandStory}</p>
        <div className="kp-story-actions"><Link href="/products" className="kp-story-button">Explore handmade pieces <span aria-hidden="true">↗</span></Link><a href="https://www.instagram.com/kpinkstudioo/" target="_blank" rel="noreferrer" className="kp-story-social"><Camera size={16}/> Follow the studio</a></div>
        <p className="kp-story-note"><Sparkles size={15}/> Made thoughtfully in Karachi, one detail at a time.</p>
      </div>
    </header>
    <ScrollReveal><section className="kp-story-values" aria-label="KPink Studio values">
      <div><span>01</span><h2>Made by hand</h2><p>Every petal, stem and finishing touch gets a little care.</p></div>
      <div><span>02</span><h2>Made to mean something</h2><p>Thoughtful keepsakes for milestones, thank-yous and ordinary lovely days.</p></div>
      <div><span>03</span><h2>Made for your person</h2><p>Choose a piece, ask us about custom details, and we’ll help shape your gift.</p></div>
    </section></ScrollReveal>
    {sections.length > 0 && <section className="kp-story-chapters">{sections.map((section, index) => <ScrollReveal key={section.id} delay={index * 70}><article className="kp-story-chapter"><span className="kp-story-number">{String(index + 1).padStart(2, "0")}</span><div><p className="kp-story-overline">{section.subtitle || "Our studio"}</p>{section.title && <h2>{section.title}</h2>}{section.body && <p>{section.body}</p>}</div></article></ScrollReveal>)}</section>}
    <ScrollReveal><footer className="kp-story-footer"><p className="kp-story-overline">A thoughtful little thing can say a lot</p><h2>Find the piece that feels like them.</h2><Link href="/collections" className="kp-story-button">Browse our collections <span aria-hidden="true">↗</span></Link></footer></ScrollReveal>
  </article>;
}

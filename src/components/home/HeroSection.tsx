"use client";

import { useLayoutEffect, useRef } from "react";
import { ArrowDown, Flower2, Sparkles } from "lucide-react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { MagneticButton } from "@/components/ui/MagneticButton";
import { SafeImage } from "@/components/ui/SafeImage";

export interface HeroConfig {
  eyebrow: string; titleA: string; titleB: string; subtitle: string;
  ctaPrimaryLabel: string; ctaPrimaryHref: string; ctaSecondaryLabel: string;
  ctaSecondaryHref: string; images: string[]; scrollLabel: string;
}

gsap.registerPlugin(ScrollTrigger);

export function HeroSection({ config }: { config?: Partial<HeroConfig> }) {
  const hero = (config ?? {}) as HeroConfig;
  const rootRef = useRef<HTMLElement>(null);
  const images = hero.images.filter(Boolean).slice(0, 4);

  useLayoutEffect(() => {
    const root = rootRef.current;
    if (!root || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const ctx = gsap.context(() => {
      gsap.from(".royal-hero-copy", { y: 26, autoAlpha: 0, duration: 0.8, stagger: 0.1, ease: "power3.out" });
      gsap.from(".royal-hero-art", { y: 32, scale: 0.97, autoAlpha: 0, duration: 1, delay: 0.16, ease: "power3.out" });
      gsap.to(".royal-hero-art-image", { yPercent: 7, ease: "none", scrollTrigger: { trigger: root, start: "top top", end: "bottom top", scrub: 0.7 } });
      gsap.to(".royal-orbit", { rotate: 18, duration: 16, repeat: -1, yoyo: true, ease: "sine.inOut" });
    }, root);
    return () => ctx.revert();
  }, []);

  return (
    <section ref={rootRef} className="kp-royal-hero relative isolate -mt-20 overflow-hidden px-5 pb-12 pt-28 text-[var(--cream)] sm:px-8 sm:pb-16 sm:pt-32 lg:min-h-svh lg:pt-24">
      <div className="pointer-events-none absolute inset-0 -z-10" aria-hidden="true">
        <div className="absolute -left-40 top-20 h-96 w-96 rounded-full bg-[#8b4e54]/20 blur-3xl" />
        <div className="absolute -right-24 bottom-0 h-[32rem] w-[32rem] rounded-full bg-[#9f8050]/10 blur-3xl" />
        <div className="royal-orbit absolute -right-48 -top-48 h-[34rem] w-[34rem] rounded-full border border-[var(--gold-light)]/15" />
        <div className="absolute -right-32 -top-32 h-[30rem] w-[30rem] rounded-full border border-[var(--gold-light)]/10" />
      </div>

      <div className="mx-auto grid w-full max-w-[1380px] items-center gap-12 lg:grid-cols-[1.02fr_.98fr] lg:gap-10 xl:gap-20">
        <div className="relative z-10 max-w-2xl lg:py-8">
          <div className="royal-hero-copy mb-7 inline-flex items-center gap-3 text-[10px] font-semibold uppercase tracking-[.3em] text-[var(--gold-light)] sm:text-xs">
            <span className="h-px w-9 bg-[var(--gold)]" />
            {hero.eyebrow}
          </div>
          <h1 className="font-display text-[clamp(3.45rem,7.1vw,7.2rem)] font-medium leading-[.91] tracking-[-.045em] text-[#fff9ed]">
            <span className="royal-hero-copy block">{hero.titleA}</span>
            <span className="royal-hero-copy mt-2 block font-light italic text-[var(--gold-light)]">{hero.titleB}</span>
          </h1>
          <p className="royal-hero-copy mt-7 max-w-lg text-sm leading-7 text-[#f8e9df]/78 sm:text-base sm:leading-8">{hero.subtitle}</p>
          <div className="royal-hero-copy mt-9 flex flex-wrap items-center gap-3 sm:gap-4">
            <MagneticButton href={hero.ctaPrimaryHref} variant="primary" magnetic={false} className="kp-hero-btn-primary !border-[var(--gold-light)] !bg-[var(--gold-light)] !text-[var(--burgundy)] hover:!border-white hover:!bg-white">
              {hero.ctaPrimaryLabel}
            </MagneticButton>
            <MagneticButton href={hero.ctaSecondaryHref} variant="secondary" magnetic={false} className="kp-hero-btn-secondary !border-white/35 !text-[#fff9ed] hover:!border-[var(--gold-light)] hover:!bg-white/10">
              {hero.ctaSecondaryLabel}
            </MagneticButton>
          </div>
          <div className="royal-hero-copy mt-11 flex items-center gap-4 border-t border-white/15 pt-5 text-[10px] uppercase tracking-[.2em] text-[#f8e9df]/65 sm:mt-14">
            <Flower2 size={19} strokeWidth={1.3} className="shrink-0 text-[var(--gold-light)]" />
            <span>Shaped by hand <span className="px-2 text-[var(--gold)]">·</span> Made to be remembered</span>
          </div>
        </div>

        <div className="royal-hero-art relative mx-auto w-full max-w-[560px] lg:ml-auto">
          <div className="absolute -inset-3 rounded-[15rem_15rem_2.5rem_2.5rem] border border-[var(--gold)]/45 sm:-inset-4" />
          <div className="relative aspect-[.83] overflow-hidden rounded-[14rem_14rem_2rem_2rem] border border-[var(--gold-light)]/55 bg-[#f0dfd0] p-2 sm:p-2.5">
            <div className="royal-hero-art-image relative h-full w-full overflow-hidden rounded-[13rem_13rem_1.5rem_1.5rem] bg-[#40202c]">
              <SafeImage src={images[0] ?? ""} alt="Handmade floral gift from KPink Studio" fill priority sizes="(max-width: 1024px) 90vw, 45vw" className="object-cover" />
              <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#210c16]/45 via-transparent to-[#210c16]/5" />
              <div className="absolute bottom-5 left-5 right-5 flex items-end justify-between gap-4 border-t border-white/40 pt-4 text-[#fff9ed] sm:bottom-7 sm:left-7 sm:right-7">
                <div><p className="text-[9px] font-semibold uppercase tracking-[.24em] text-[var(--gold-light)]">The KPink touch</p><p className="mt-1 font-display text-xl italic sm:text-2xl">A little wonder, by hand.</p></div>
                <Sparkles className="mb-1 shrink-0 text-[var(--gold-light)]" size={20} strokeWidth={1.4}/>
              </div>
            </div>
          </div>
          {images[1] && <div className="absolute -bottom-5 -left-4 h-28 w-24 overflow-hidden rounded-[5rem_5rem_1rem_1rem] border-[5px] border-[#fff9ed] shadow-xl sm:-bottom-7 sm:-left-9 sm:h-36 sm:w-28"><SafeImage src={images[1]} alt="A second handmade KPink creation" fill sizes="120px" className="object-cover"/></div>}
          <div className="absolute -right-2 top-12 flex h-[5.2rem] w-[5.2rem] flex-col items-center justify-center rounded-full border border-[var(--gold-light)]/75 bg-[#40202c]/90 text-center text-[8px] uppercase leading-4 tracking-[.2em] text-[var(--gold-light)] shadow-lg sm:-right-5 sm:h-24 sm:w-24 sm:text-[9px]">
            Karachi<br/><span className="text-base text-[#fff9ed]">✳</span>Made with care
          </div>
        </div>
      </div>

      <a href="#collections" className="mx-auto mt-14 flex w-fit items-center gap-3 text-[9px] font-medium uppercase tracking-[.25em] text-[#f8e9df]/60 transition-colors hover:text-[var(--gold-light)] lg:mt-8" aria-label={hero.scrollLabel}>
        <span>{hero.scrollLabel}</span><ArrowDown size={13} className="animate-bounce"/>
      </a>
    </section>
  );
}

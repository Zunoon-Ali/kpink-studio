"use client";

export interface HeroConfig {
  eyebrow: string;
  titleA: string;
  titleB: string;
  subtitle: string;
  ctaPrimaryLabel: string;
  ctaPrimaryHref: string;
  ctaSecondaryLabel: string;
  ctaSecondaryHref: string;
  images: string[];
  scrollLabel: string;
}

import { useLayoutEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { MagneticButton } from "@/components/ui/MagneticButton";
import { SafeImage } from "@/components/ui/SafeImage";

gsap.registerPlugin(ScrollTrigger);

const FLOAT_POSITIONS = [
  "left-[6%] top-[16%] h-36 w-28",
  "right-[8%] top-[18%] h-40 w-32",
  "bottom-[14%] left-[12%] h-32 w-28 rounded-3xl",
  "bottom-[16%] right-[11%] h-32 w-28 rounded-3xl",
];

export function HeroSection({ config }: { config?: Partial<HeroConfig> }) {
  const hero = (config ?? {}) as HeroConfig;
  const rootRef = useRef<HTMLElement>(null);
  const squiggleRef = useRef<SVGPathElement>(null);

  useLayoutEffect(() => {
    const ctx = gsap.context(() => {
      const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      if (reduced) return;

      gsap.from(".hero-word", {
        y: 60,
        opacity: 0,
        duration: 0.9,
        stagger: 0.08,
        ease: "power3.out",
      });

      if (squiggleRef.current) {
        const len = squiggleRef.current.getTotalLength();
        gsap.fromTo(
          squiggleRef.current,
          { strokeDasharray: len, strokeDashoffset: len },
          { strokeDashoffset: 0, duration: 1.4, ease: "power2.out", delay: 0.2 }
        );
      }

      gsap.utils.toArray<HTMLElement>(".hero-float").forEach((el, idx) => {
        gsap.to(el, {
          y: idx % 2 === 0 ? -14 : 14,
          duration: 2.8 + idx * 0.4,
          repeat: -1,
          yoyo: true,
          ease: "sine.inOut",
        });

        gsap.to(el, {
          yPercent: (idx + 1) * -12,
          ease: "none",
          scrollTrigger: {
            trigger: rootRef.current,
            start: "top top",
            end: "bottom top",
            scrub: true,
          },
        });
      });
    }, rootRef);

    return () => ctx.revert();
  }, []);

  const images = hero.images.filter(Boolean).slice(0, 4);

  return (
    <section
      ref={rootRef}
      className="kp-royal-hero relative flex min-h-[90vh] flex-col items-center justify-center overflow-hidden px-6 py-20 text-center"
    >
      <svg
        className="pointer-events-none absolute left-1/2 top-1/2 w-[90vw] max-w-4xl -translate-x-1/2 -translate-y-1/2 opacity-35"
        viewBox="0 0 800 300"
        fill="none"
        aria-hidden="true"
      >
        <path
          ref={squiggleRef}
          d="M20 180 C120 40, 220 260, 340 130 C460 0, 560 250, 780 90"
          stroke="var(--kp-accent, #E8789A)"
          strokeWidth="4"
          strokeLinecap="round"
        />
      </svg>

      {images.map((src, i) => (
        <div
          key={src + i}
          className={`hero-float pointer-events-none absolute overflow-hidden arch-mask border border-[var(--gold)]/40 bg-white/80 opacity-35 shadow-lg sm:opacity-70 md:opacity-100 ${FLOAT_POSITIONS[i % FLOAT_POSITIONS.length]}`}
        >
          <SafeImage src={src} alt="" fill className="object-cover" />
        </div>
      ))}

      <div className="relative z-10 max-w-5xl">
        <span className="hero-word mx-auto mb-7 inline-flex items-center gap-3 rounded-full border border-[var(--gold)]/45 bg-white/65 px-5 py-2 text-[10px] font-semibold uppercase tracking-[.25em] text-[var(--maroon)] shadow-sm">
          <span className="h-1.5 w-1.5 rounded-full bg-[var(--gold)]" /> Karachi · Handmade with care
        </span>
        <p className="hero-word text-xs font-semibold uppercase tracking-[0.28em] text-[var(--gold)]">
          {hero.eyebrow}
        </p>

        <h1 className="mt-6 font-display text-[clamp(3rem,9.5vw,7.5rem)] font-medium leading-[0.95] tracking-tight text-[var(--maroon)]">
          <span className="hero-word inline-block">{hero.titleA}</span>
          <br />
          <span className="hero-word inline-block italic text-[var(--rose-pink)]">
            {hero.titleB}
          </span>
        </h1>

        <p className="hero-word mx-auto mt-6 max-w-xl text-base text-[var(--dark-brown)]/80 sm:text-lg">
          {hero.subtitle}
        </p>

        <div className="hero-word mt-10 flex flex-wrap items-center justify-center gap-4">
          <MagneticButton href={hero.ctaPrimaryHref} variant="primary" magnetic={false}>
            {hero.ctaPrimaryLabel}
          </MagneticButton>
          <MagneticButton href={hero.ctaSecondaryHref} variant="secondary" magnetic={false}>
            {hero.ctaSecondaryLabel}
          </MagneticButton>
        </div>
      </div>

      <div className="mt-14 flex items-center gap-2 text-[11px] font-medium uppercase tracking-[0.25em] text-[var(--maroon)]/70">
        <span className="inline-block animate-spin text-[var(--gold)]" style={{ animationDuration: "8s" }}>
          ✳
        </span>
        <span>{hero.scrollLabel}</span>
      </div>
    </section>
  );
}

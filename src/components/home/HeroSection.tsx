"use client";

import { useLayoutEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { MagneticButton } from "@/components/ui/MagneticButton";
import { SafeImage } from "@/components/ui/SafeImage";

gsap.registerPlugin(ScrollTrigger);

export function HeroSection() {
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

  return (
    <section
      ref={rootRef}
      className="relative flex min-h-[90vh] flex-col items-center justify-center overflow-hidden bg-[var(--cream)] px-6 py-20 text-center"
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
          stroke="#E8789A"
          strokeWidth="4"
          strokeLinecap="round"
        />
      </svg>

      {/* Floating cut-outs */}
      <div className="hero-float pointer-events-none absolute left-[6%] top-[16%] hidden h-36 w-28 overflow-hidden arch-mask border border-[var(--gold)]/40 bg-white/80 shadow-lg md:block">
        <SafeImage src="/images/bouquet-01.png" alt="Pipe-cleaner bouquet" fill className="object-cover" />
      </div>
      <div className="hero-float pointer-events-none absolute right-[8%] top-[18%] hidden h-40 w-32 overflow-hidden arch-mask border border-[var(--gold)]/40 bg-white/80 shadow-lg md:block">
        <SafeImage src="/images/crochet-01.png" alt="Crochet rose charm" fill className="object-cover" />
      </div>
      <div className="hero-float pointer-events-none absolute bottom-[14%] left-[12%] hidden h-32 w-28 overflow-hidden rounded-3xl border border-[var(--gold)]/40 bg-white/80 shadow-lg lg:block">
        <SafeImage src="/images/keepsake-01.png" alt="Maroon keepsake box" fill className="object-cover" />
      </div>
      <div className="hero-float pointer-events-none absolute bottom-[16%] right-[11%] hidden h-32 w-28 overflow-hidden rounded-3xl border border-[var(--gold)]/40 bg-white/80 shadow-lg lg:block">
        <SafeImage src="/images/bouquet-03.png" alt="Daisy single stem" fill className="object-cover" />
      </div>

      <div className="relative z-10 max-w-5xl">
        <p className="hero-word text-xs font-semibold uppercase tracking-[0.28em] text-[var(--gold)]">
          Handmade in Karachi ✳ Made to Stay
        </p>

        <h1 className="mt-6 font-display text-[clamp(3rem,9.5vw,7.5rem)] font-medium leading-[0.95] tracking-tight text-[var(--maroon)]">
          <span className="hero-word inline-block">Made with love,</span>
          <br />
          <span className="hero-word inline-block italic text-[var(--rose-pink)]">
            gifted with meaning.
          </span>
        </h1>

        <p className="hero-word mx-auto mt-6 max-w-xl text-base text-[var(--dark-brown)]/80 sm:text-lg">
          Handmade flowers &amp; thoughtful gifts from Karachi. Each petal
          placed. Each ribbon tied. Each parcel packed just for you.
        </p>

        <div className="hero-word mt-10 flex flex-wrap items-center justify-center gap-4">
          <MagneticButton href="#find-your-feeling" variant="primary">
            Find their something
          </MagneticButton>
          <MagneticButton href="/collections" variant="secondary">
            Explore collections
          </MagneticButton>
        </div>
      </div>

      <div className="mt-14 flex items-center gap-2 text-[11px] font-medium uppercase tracking-[0.25em] text-[var(--maroon)]/70">
        <span className="inline-block animate-spin text-[var(--gold)]" style={{ animationDuration: "8s" }}>
          ✳
        </span>
        <span>Scroll to find a gift</span>
      </div>
    </section>
  );
}

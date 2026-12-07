"use client";

import { useLayoutEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

const CHAPTERS = [
  {
    num: "01",
    title: "It starts with a single stem.",
    desc: "Soft chenille wire, twisted by hand until it holds the gentle curve of a real bloom.",
  },
  {
    num: "02",
    title: "Every petal is placed by hand.",
    desc: "Layered one by one in blush, rose, and cream—crafted to never wilt or fade.",
  },
  {
    num: "03",
    title: "Then it's wrapped like it's for someone we love.",
    desc: "Tied with satin ribbon, tucked with a handwritten note, and packed for Karachi & beyond.",
  },
];

export function StoryPinnedSection() {
  const sectionRef = useRef<HTMLElement>(null);
  const [active, setActive] = useState(0);

  useLayoutEffect(() => {
    const ctx = gsap.context(() => {
      const mm = gsap.matchMedia();
      mm.add("(min-width: 768px)", () => {
        ScrollTrigger.create({
          trigger: sectionRef.current,
          start: "top top",
          end: "+=1800",
          pin: true,
          scrub: true,
          onUpdate: (self) => {
            const idx = Math.min(
              CHAPTERS.length - 1,
              Math.floor(self.progress * CHAPTERS.length)
            );
            setActive(idx);
          },
        });
      });
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  return (
    <section
      ref={sectionRef}
      className="relative flex min-h-[85vh] items-center bg-[var(--maroon)] px-6 py-20 text-[var(--cream)]"
    >
      <div className="mx-auto grid w-full max-w-6xl items-center gap-12 md:grid-cols-12">
        <div className="md:col-span-2 flex md:flex-col gap-4">
          {CHAPTERS.map((c, idx) => (
            <button
              key={c.num}
              type="button"
              onClick={() => setActive(idx)}
              className={`text-left font-display text-lg transition-all ${
                active === idx
                  ? "text-[var(--gold-light)] scale-110 font-semibold"
                  : "text-[var(--cream)]/40"
              }`}
            >
              {c.num}
            </button>
          ))}
        </div>

        <div className="md:col-span-10 border-l border-[var(--gold)]/30 pl-8">
          <span className="font-display text-6xl font-light text-[var(--gold-light)] sm:text-8xl">
            {CHAPTERS[active].num}
          </span>
          <h2 className="mt-4 font-display text-3xl font-medium leading-tight sm:text-5xl">
            {CHAPTERS[active].title}
          </h2>
          <p className="mt-4 max-w-xl text-base text-[var(--blush-pink)]/90 sm:text-lg">
            {CHAPTERS[active].desc}
          </p>
        </div>
      </div>
    </section>
  );
}

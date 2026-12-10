"use client";

import { useLayoutEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

export interface StoryChapter {
  num: string;
  title: string;
  desc: string;
}

export function StoryPinnedSection({ chapters }: { chapters?: StoryChapter[] }) {
  const items = chapters?.filter((chapter) => chapter.title.trim()) ?? [];
  const sectionRef = useRef<HTMLElement>(null);
  const [active, setActive] = useState(0);

  useLayoutEffect(() => {
    const scope = sectionRef.current;
    if (!scope) return;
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
              items.length - 1,
              Math.floor(self.progress * items.length)
            );
            setActive(idx);
          },
        });
      });
    }, scope);

    return () => ctx.revert();
  }, [items.length]);

  if (items.length === 0) return null;

  const current = items[Math.min(active, items.length - 1)] ?? items[0];

  return (
    <section
      ref={sectionRef}
      className="relative flex min-h-[85vh] items-center bg-[var(--maroon)] px-6 py-20 text-[var(--cream)]"
    >
      <div className="mx-auto grid w-full max-w-6xl items-center gap-12 md:grid-cols-12">
        <div className="md:col-span-2 flex md:flex-col gap-4">
          {items.map((c, idx) => (
            <button
              key={c.num + idx}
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
            {current?.num}
          </span>
          <h2 className="mt-4 font-display text-3xl font-medium leading-tight sm:text-5xl">
            {current?.title}
          </h2>
          <p className="mt-4 max-w-xl text-base text-[var(--blush-pink)]/90 sm:text-lg">
            {current?.desc}
          </p>
        </div>
      </div>
    </section>
  );
}

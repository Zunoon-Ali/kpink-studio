"use client";

import { MagneticButton } from "@/components/ui/MagneticButton";
import { SafeImage } from "@/components/ui/SafeImage";

export function MeetTheMaker() {
  return (
    <section className="bg-[var(--cream)] px-6 py-24">
      <div className="mx-auto grid max-w-6xl items-center gap-14 md:grid-cols-2">
        <div className="relative mx-auto flex h-80 w-full max-w-md items-center justify-center">
          <div className="absolute -left-2 top-4 h-60 w-48 -rotate-6 overflow-hidden rounded-2xl border-4 border-white bg-white shadow-xl">
            <SafeImage src="/images/maker-01.jpg" alt="Studio table" fill className="object-cover" />
          </div>
          <div className="relative z-10 h-64 w-52 overflow-hidden rounded-2xl border-4 border-white bg-white shadow-2xl">
            <SafeImage src="/images/maker-02.jpg" alt="Handcrafting petals" fill className="object-cover" />
          </div>
          <div className="absolute -right-2 bottom-2 h-56 w-44 rotate-6 overflow-hidden rounded-2xl border-4 border-white bg-white shadow-xl">
            <SafeImage src="/images/maker-03.jpg" alt="Gift wrapping" fill className="object-cover" />
          </div>
        </div>

        <div>
          <p className="font-script text-3xl text-[var(--rose-pink)]">
            A little note from our studio
          </p>
          <h2 className="mt-2 font-display text-4xl font-medium text-[var(--maroon)]">
            Crafted slowly, <span className="italic">gifted deeply.</span>
          </h2>
          <p className="mt-5 leading-relaxed text-[var(--dark-brown)]/80">
            KPink Studio began at a small desk in Karachi with a handful of
            pastel pipe cleaners, satin ribbons, and a simple wish: to make
            gifts that never wilt and always feel personal.
          </p>
          <p className="mt-4 font-script text-2xl text-[var(--gold)]">
            — With love, KPink
          </p>
          <div className="mt-7">
            <MagneticButton href="/about" variant="soft">
              Get to know our story
            </MagneticButton>
          </div>
        </div>
      </div>
    </section>
  );
}

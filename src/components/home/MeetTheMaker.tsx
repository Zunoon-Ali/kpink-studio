"use client";

import { MagneticButton } from "@/components/ui/MagneticButton";
import { SafeImage } from "@/components/ui/SafeImage";

export interface MakerConfig {
  scriptNote: string;
  title: string;
  body: string;
  signature: string;
  ctaLabel: string;
  ctaHref: string;
  images: string[];
}

export function MeetTheMaker({ config }: { config?: Partial<MakerConfig> }) {
  if (!config) return null;
  const maker = config as MakerConfig;
  const images = maker.images.filter(Boolean).slice(0, 3);

  return (
    <section className="bg-[var(--cream)] px-6 py-24">
      <div className="mx-auto grid max-w-6xl items-center gap-14 md:grid-cols-2">
        {images.length > 0 && (
          <div className="relative mx-auto flex h-80 w-full max-w-md items-center justify-center">
            {images[0] && (
              <div className="absolute -left-2 top-4 h-60 w-48 -rotate-6 overflow-hidden rounded-2xl border-4 border-white bg-white shadow-xl">
                <SafeImage src={images[0]} alt="Studio" fill className="object-cover" />
              </div>
            )}
            {images[1] && (
              <div className="relative z-10 h-64 w-52 overflow-hidden rounded-2xl border-4 border-white bg-white shadow-2xl">
                <SafeImage src={images[1]} alt="Handcrafting" fill className="object-cover" />
              </div>
            )}
            {images[2] && (
              <div className="absolute -right-2 bottom-2 h-56 w-44 rotate-6 overflow-hidden rounded-2xl border-4 border-white bg-white shadow-xl">
                <SafeImage src={images[2]} alt="Gift wrapping" fill className="object-cover" />
              </div>
            )}
          </div>
        )}

        <div>
          <p className="font-script text-3xl text-[var(--rose-pink)]">{maker.scriptNote}</p>
          <h2 className="mt-2 font-display text-4xl font-medium text-[var(--maroon)]">
            {maker.title}
          </h2>
          <p className="mt-5 leading-relaxed text-[var(--dark-brown)]/80">{maker.body}</p>
          <p className="mt-4 font-script text-2xl text-[var(--gold)]">{maker.signature}</p>
          <div className="mt-7">
            <MagneticButton href={maker.ctaHref} variant="soft">
              {maker.ctaLabel}
            </MagneticButton>
          </div>
        </div>
      </div>
    </section>
  );
}

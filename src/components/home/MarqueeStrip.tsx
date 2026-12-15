"use client";

export function MarqueeStrip({ words }: { words?: string[] }) {
  const items = words?.filter(Boolean) ?? [];
  if (items.length === 0) return null;

  const row = (
    <div className="flex shrink-0 items-center gap-8 px-4">
      {items.map((w, i) => (
        <span key={i} className="inline-flex items-center gap-8 font-display text-2xl italic text-[var(--maroon)] sm:text-4xl">
          <span>{w}</span>
          <span className="not-italic text-[var(--gold)]">✳</span>
        </span>
      ))}
    </div>
  );

  return (
    <section className="marquee-strip my-6 -rotate-2 overflow-hidden bg-[var(--blush-pink)] py-5 shadow-sm">
      <div className="flex w-max animate-marquee-left">
        {row}
        {row}
      </div>
      <div className="mt-2 flex w-max animate-marquee-right opacity-80">
        {row}
        {row}
      </div>
    </section>
  );
}

"use client";

export function AnnouncementMarquee({ items }: { items?: string[] }) {
  const texts = items?.filter(Boolean) ?? [];
  if (texts.length === 0) return null;

  const row = (
    <div className="flex shrink-0 items-center gap-6 px-3">
      {texts.map((text, i) => (
        <span key={i} className="inline-flex items-center gap-6 text-[11px] font-medium uppercase tracking-[0.22em]">
          <span>{text}</span>
          <span className="text-[var(--gold)]" aria-hidden="true">
            ✳
          </span>
        </span>
      ))}
    </div>
  );

  return (
    <div className="marquee-pause relative z-50 overflow-hidden bg-[var(--burgundy)] py-2 text-[var(--cream)]">
      <div className="flex w-max animate-marquee-left">
        {row}
        {row}
      </div>
    </div>
  );
}

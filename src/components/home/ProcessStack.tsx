"use client";

import { ProcessStep } from "@prisma/client";

const CARD_STYLES = [
  "bg-[var(--blush-pink)] text-[var(--maroon)]",
  "bg-[var(--cream)] text-[var(--maroon)] border border-[var(--gold)]/40",
  "bg-[var(--maroon)] text-[var(--cream)]",
];

export function ProcessStack({ steps, content }: { steps?: Array<Pick<ProcessStep, "title" | "description">>; content?: { eyebrow?: string; title?: string } }) {
  const items = steps ?? [];
  if (items.length === 0) return null;

  return (
    <section className="bg-[var(--cream)] px-6 py-24">
      <div className="mx-auto max-w-4xl">
        {(content?.eyebrow || content?.title) && <div className="text-center">
          {content.eyebrow && <p className="text-xs font-semibold uppercase tracking-[0.25em] text-[var(--gold)]">{content.eyebrow}</p>}
          {content.title && <h2 className="mt-2 font-display text-4xl font-medium text-[var(--maroon)] sm:text-5xl">{content.title}</h2>}
        </div>}

        <div className="mt-14 space-y-6">
          {items.map((step, idx) => (
            <div
              key={idx}
              style={{ top: `${96 + idx * 24}px` }}
              className={`sticky rounded-[2rem] p-8 shadow-lg sm:p-12 ${CARD_STYLES[idx % CARD_STYLES.length]}`}
            >
              <span className="font-display text-sm font-semibold tracking-widest text-[var(--gold)]">
                {String(idx + 1).padStart(2, "0")}
              </span>
              <h3 className="mt-2 font-display text-3xl font-medium sm:text-4xl">
                {step.title}
              </h3>
              <p className="mt-3 max-w-xl text-base opacity-85">{step.description}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

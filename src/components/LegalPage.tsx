import type { ReactNode } from "react";

export function LegalPage({
  title,
  intro,
  children,
}: {
  title: string;
  intro?: string;
  children: ReactNode;
}) {
  return (
    <div className="mx-auto max-w-3xl px-4 py-16 sm:px-6">
      <span className="text-xs font-semibold uppercase tracking-[0.2em] text-[var(--kp-accent)]">
        KPink Studio
      </span>
      <h1 className="mt-2 font-serif-display text-3xl font-semibold sm:text-4xl">
        {title}
      </h1>
      {intro && (
        <p className="mt-3 text-sm leading-relaxed text-[var(--kp-text)]/70">
          {intro}
        </p>
      )}
      <div className="prose-kp mt-8 space-y-6 text-sm leading-relaxed text-[var(--kp-text)]/80 [&_h2]:font-serif-display [&_h2]:text-lg [&_h2]:font-semibold [&_h2]:text-[var(--kp-text)] [&_ul]:list-disc [&_ul]:space-y-1.5 [&_ul]:pl-5">
        {children}
      </div>
    </div>
  );
}

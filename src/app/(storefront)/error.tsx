"use client";

export default function StorefrontError({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <main className="mx-auto max-w-2xl px-6 py-24 text-center">
      <p className="eyebrow">A little pause</p>
      <h1 className="mt-3 font-serif-display text-3xl">The studio is having trouble loading.</h1>
      <p className="mt-4 text-sm text-[var(--kp-text)]/70">Please try again in a moment. Your cart and order details remain safe.</p>
      <button className="button button-dark mt-8" onClick={reset}>Try again</button>
    </main>
  );
}

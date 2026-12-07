"use client";

export default function GlobalError({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <html lang="en">
      <body className="min-h-screen bg-[#faf8f3] text-[#2e2b27]">
        <main className="mx-auto max-w-2xl px-6 py-24 text-center" role="alert">
          <p className="text-xs font-semibold uppercase tracking-[0.2em]">KPink Studio</p>
          <h1 className="mt-4 font-serif text-3xl">We could not load the studio right now.</h1>
          <p className="mt-4 text-sm opacity-70">Please try again in a moment. Your cart and order details remain safe.</p>
          <button className="mt-8 rounded-full bg-[#2e2b27] px-6 py-3 text-sm text-white" onClick={reset}>Try again</button>
        </main>
      </body>
    </html>
  );
}

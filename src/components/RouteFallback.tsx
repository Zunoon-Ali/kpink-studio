export function RouteFallback() {
  return (
    <div className="mx-auto max-w-7xl animate-pulse px-4 py-14 sm:px-6 lg:px-8">
      <div className="h-9 w-56 rounded-2xl bg-[var(--kp-soft-pink)]/60" />
      <div className="mt-3 h-4 w-80 rounded-xl bg-[var(--kp-soft-pink)]/40" />
      <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {Array.from({ length: 6 }).map((_, i) => (
          <div
            key={i}
            className="h-72 rounded-3xl bg-[var(--kp-soft-pink)]/40"
          />
        ))}
      </div>
    </div>
  );
}

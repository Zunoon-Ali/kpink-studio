"use client";

export default function AdminError({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <main className="admin-page" role="alert">
      <header className="admin-page-heading">
        <p className="admin-page-kicker">Studio desk</p>
        <h1>We could not load this workspace.</h1>
        <p>The store data service may be temporarily unavailable. Please retry.</p>
      </header>
      <button className="button button-dark" onClick={reset}>Try again</button>
    </main>
  );
}

"use client";

import Image from "next/image";
import Link from "next/link";
import { Suspense, useState } from "react";
import { useSearchParams } from "next/navigation";

export default function ForgotPasswordPage() {
  return <Suspense fallback={<main className="min-h-screen bg-[var(--cream)]" />}><ForgotPasswordForm /></Suspense>;
}

function ForgotPasswordForm() {
  const searchParams = useSearchParams();
  const [token, setToken] = useState(() => searchParams.get("token") || "");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmation, setConfirmation] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setMessage("");
    if (token && password !== confirmation) {
      setError("The passwords do not match.");
      return;
    }
    setBusy(true);
    try {
      const response = await fetch(token ? "/api/auth/password/reset" : "/api/auth/password/forgot", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(token ? { token, password } : { email }),
      });
      const data = await response.json();
      if (!response.ok) setError(data.error || "We could not complete this request.");
      else {
        setMessage(data.message);
        if (token) {
          setToken("");
          window.history.replaceState({}, "", "/login/forgot-password");
        }
      }
    } catch {
      setError("Network error. Please try again.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-[var(--cream)] px-4 py-10 text-[var(--dark-brown)]">
      <section className="w-full max-w-md rounded-3xl border border-[var(--blush-pink)] bg-white p-8 shadow-xl shadow-[var(--maroon)]/10">
        <div className="text-center">
          <Image src="/logo.png" alt="K Pink Studio" width={64} height={64} className="mx-auto rounded-full" />
          <h1 className="mt-4 font-display text-2xl font-semibold text-[var(--maroon)]">{token ? "Choose a new password" : "Reset your password"}</h1>
          <p className="mt-2 text-sm leading-6 text-[var(--dark-brown)]/70">{token ? "Use a strong password you have not used elsewhere." : "We’ll email a secure reset link if this address is eligible."}</p>
        </div>
        <form onSubmit={submit} className="mt-7 space-y-4">
          {token ? <>
            <input required type="password" autoComplete="new-password" minLength={12} maxLength={128} value={password} onChange={(event) => setPassword(event.target.value)} placeholder="New password (12+ characters)" className="w-full rounded-2xl border border-[var(--blush-pink)] bg-[var(--cream)]/40 px-4 py-3 text-sm text-[var(--dark-brown)] outline-none placeholder:text-[var(--dark-brown)]/45 focus:border-[var(--maroon)] focus:ring-2 focus:ring-[var(--maroon)]/15" />
            <input required type="password" autoComplete="new-password" minLength={12} maxLength={128} value={confirmation} onChange={(event) => setConfirmation(event.target.value)} placeholder="Confirm new password" className="w-full rounded-2xl border border-[var(--blush-pink)] bg-[var(--cream)]/40 px-4 py-3 text-sm text-[var(--dark-brown)] outline-none placeholder:text-[var(--dark-brown)]/45 focus:border-[var(--maroon)] focus:ring-2 focus:ring-[var(--maroon)]/15" />
          </> : <input required type="email" autoComplete="email" value={email} onChange={(event) => setEmail(event.target.value)} placeholder="Admin email" className="w-full rounded-2xl border border-[var(--blush-pink)] bg-[var(--cream)]/40 px-4 py-3 text-sm text-[var(--dark-brown)] outline-none placeholder:text-[var(--dark-brown)]/45 focus:border-[var(--maroon)] focus:ring-2 focus:ring-[var(--maroon)]/15" />}
          {error && <p role="alert" className="rounded-xl bg-red-50 px-3 py-2 text-sm text-red-700">{error}</p>}
          {message && <p role="status" aria-live="polite" className="rounded-xl border border-emerald-200 bg-emerald-50 px-3 py-3 text-sm leading-5 text-emerald-900">{message}</p>}
          <button type="submit" disabled={busy} className="w-full rounded-full bg-[var(--maroon)] px-5 py-3.5 text-sm font-semibold text-[var(--cream)] shadow-md shadow-[var(--maroon)]/20 transition-colors hover:bg-[var(--burgundy)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--gold)] focus-visible:ring-offset-2 disabled:cursor-wait disabled:bg-[var(--maroon)]/70">{busy ? "Please wait…" : token ? "Update password" : "Send reset link"}</button>
        </form>
        <p className="mt-6 text-center text-sm"><Link href="/login" className="font-medium text-[var(--maroon)] underline underline-offset-4">Back to sign in</Link></p>
      </section>
    </main>
  );
}

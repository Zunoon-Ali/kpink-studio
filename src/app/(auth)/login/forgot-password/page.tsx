"use client";

import Image from "next/image";
import Link from "next/link";
import { Suspense, useState } from "react";
import { useSearchParams } from "next/navigation";

export default function ForgotPasswordPage() {
  return <Suspense fallback={<main className="min-h-screen bg-[var(--kp-bg)]" />}><ForgotPasswordForm /></Suspense>;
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
    <main className="flex min-h-screen items-center justify-center bg-[var(--kp-bg)] px-4 py-10">
      <section className="w-full max-w-md rounded-3xl border border-[var(--kp-soft-pink)] bg-white p-8 shadow-sm">
        <div className="text-center">
          <Image src="/logo.png" alt="K Pink Studio" width={64} height={64} className="mx-auto rounded-full" />
          <h1 className="mt-4 font-serif-display text-2xl font-semibold">{token ? "Choose a new password" : "Reset your password"}</h1>
          <p className="mt-2 text-sm text-[var(--kp-text)]/65">{token ? "Use a strong password you have not used elsewhere." : "We’ll email a secure reset link if this address is eligible."}</p>
        </div>
        <form onSubmit={submit} className="mt-7 space-y-4">
          {token ? <>
            <input required type="password" autoComplete="new-password" minLength={12} maxLength={128} value={password} onChange={(event) => setPassword(event.target.value)} placeholder="New password (12+ characters)" className="w-full rounded-2xl border border-[var(--kp-soft-pink)] px-4 py-3 text-sm outline-none focus:border-[var(--kp-accent)]" />
            <input required type="password" autoComplete="new-password" minLength={12} maxLength={128} value={confirmation} onChange={(event) => setConfirmation(event.target.value)} placeholder="Confirm new password" className="w-full rounded-2xl border border-[var(--kp-soft-pink)] px-4 py-3 text-sm outline-none focus:border-[var(--kp-accent)]" />
          </> : <input required type="email" autoComplete="email" value={email} onChange={(event) => setEmail(event.target.value)} placeholder="Admin email" className="w-full rounded-2xl border border-[var(--kp-soft-pink)] px-4 py-3 text-sm outline-none focus:border-[var(--kp-accent)]" />}
          {error && <p role="alert" className="text-xs text-red-600">{error}</p>}
          {message && <p role="status" className="text-xs text-emerald-700">{message}</p>}
          <button disabled={busy} className="w-full rounded-full bg-[var(--kp-accent)] py-3 text-sm font-semibold text-white disabled:opacity-50">{busy ? "Please wait…" : token ? "Update password" : "Send reset link"}</button>
        </form>
        <p className="mt-6 text-center text-sm"><Link href="/login" className="font-medium text-[var(--kp-accent)] underline">Back to sign in</Link></p>
      </section>
    </main>
  );
}

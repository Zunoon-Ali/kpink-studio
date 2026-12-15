"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";

export default function VerifyLoginPage() {
  const router = useRouter();
  const [code, setCode] = useState("");
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [loading, setLoading] = useState(false);
  const [resending, setResending] = useState(false);
  const [cooldown, setCooldown] = useState(0);

  useEffect(() => {
    const deliveryFailed = new URLSearchParams(window.location.search).get("delivery") === "failed";
    if (!deliveryFailed) return;
    const frame = window.requestAnimationFrame(() => setNotice("The email service did not confirm delivery. You can resend a code here without signing in again."));
    return () => window.cancelAnimationFrame(frame);
  }, []);

  useEffect(() => {
    if (cooldown <= 0) return;
    const timer = window.setTimeout(() => setCooldown((value) => Math.max(0, value - 1)), 1000);
    return () => window.clearTimeout(timer);
  }, [cooldown]);

  async function verify(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setLoading(true);
    try {
      const response = await fetch("/api/auth/verify", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ code }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "That code could not be verified.");
      router.replace("/admin/dashboard");
      router.refresh();
    } catch (reason: unknown) {
      setError(reason instanceof Error ? reason.message : "Could not verify the code.");
    } finally { setLoading(false); }
  }

  async function resend() {
    setError("");
    setNotice("");
    setResending(true);
    try {
      const response = await fetch("/api/auth/mfa/resend", { method: "POST" });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Could not resend the code.");
      if (data.emailSent) {
        setNotice("A new code was sent. Use the newest message; older codes are replaced.");
        setCooldown(30);
      } else {
        setNotice("Email delivery is still unavailable. If you are running locally, check the npm run dev terminal for the latest code; otherwise retry after checking SMTP settings.");
        setCooldown(8);
      }
    } catch (reason: unknown) {
      setError(reason instanceof Error ? reason.message : "Could not resend the code.");
    } finally { setResending(false); }
  }

  return (
    <div className="auth-page flex min-h-screen items-center justify-center bg-[var(--cream)] px-4 py-10 text-[var(--dark-brown)]">
      <div className="auth-card w-full max-w-md rounded-3xl border border-[var(--blush-pink)] bg-white p-8 shadow-xl shadow-[var(--maroon)]/10">
        <div className="text-center">
          <Image src="/logo.png" alt="K Pink Studio" width={72} height={72} className="mx-auto rounded-full border border-[var(--gold)]/40" />
          <h1 className="mt-3 font-display text-2xl font-semibold text-[var(--maroon)]">Verify your sign-in</h1>
          <p className="mt-2 text-sm leading-relaxed text-[var(--dark-brown)]/70">Enter the latest six-digit code. Codes expire after five minutes. If the email doesn’t arrive, resend it here without restarting sign-in.</p>
        </div>
        <form onSubmit={verify} className="mt-6 space-y-4">
          <label htmlFor="otp-code" className="sr-only">Six-digit verification code</label>
          <input id="otp-code" required inputMode="numeric" autoComplete="one-time-code" pattern="[0-9]{6}" minLength={6} maxLength={6} value={code} onChange={(event) => setCode(event.target.value.replace(/\D/g, "").slice(0, 6))} placeholder="000000" className="w-full rounded-2xl border border-[var(--blush-pink)] bg-[var(--cream)]/40 px-4 py-4 text-center font-mono text-2xl tracking-[.5em] text-[var(--dark-brown)] outline-none focus:border-[var(--maroon)] focus:ring-2 focus:ring-[var(--maroon)]/15" />
          {error && <p role="alert" className="rounded-xl bg-red-50 px-3 py-2 text-center text-sm text-red-700">{error}</p>}
          {notice && <p role="status" aria-live="polite" className="rounded-xl border border-emerald-200 bg-emerald-50 px-3 py-3 text-sm leading-5 text-emerald-900">{notice}</p>}
          <button type="submit" disabled={loading || code.length !== 6} className="w-full rounded-full bg-[var(--maroon)] py-3.5 text-sm font-semibold text-[var(--cream)] shadow-md shadow-[var(--maroon)]/20 transition-colors hover:bg-[var(--burgundy)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--gold)] focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50">{loading ? "Verifying…" : "Verify and open dashboard"}</button>
        </form>
        <button type="button" onClick={resend} disabled={resending || cooldown > 0} className="mt-3 w-full rounded-full border border-[var(--maroon)] px-5 py-3 text-sm font-semibold text-[var(--maroon)] transition-colors hover:bg-[var(--blush-pink)]/35 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--gold)] disabled:cursor-wait disabled:opacity-55">
          {resending ? "Sending new code…" : cooldown > 0 ? `Resend available in ${cooldown}s` : "Resend code"}
        </button>
        <p className="mt-5 text-center text-xs text-[var(--dark-brown)]/60">Verification expired? <Link href="/login" className="font-medium text-[var(--maroon)] underline underline-offset-4">Start a new sign-in</Link></p>
      </div>
    </div>
  );
}

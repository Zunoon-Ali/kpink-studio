"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";

export default function VerifyLoginPage() {
  const router = useRouter();
  const [code, setCode] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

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

  return (
    <div className="flex min-h-screen items-center justify-center bg-[var(--kp-bg)] px-4">
      <div className="w-full max-w-md rounded-3xl border border-[var(--kp-soft-pink)] bg-white p-8 shadow-sm">
        <div className="text-center">
          <Image src="/logo.png" alt="K Pink Studio" width={72} height={72} className="mx-auto rounded-full" />
          <h1 className="mt-3 font-serif-display text-2xl font-semibold">Check your email</h1>
          <p className="mt-2 text-xs leading-relaxed text-[var(--kp-text)]/65">We sent a six-digit sign-in code to the allowed admin email. It expires in five minutes.</p>
        </div>
        <form onSubmit={verify} className="mt-6 space-y-4">
          <label htmlFor="otp-code" className="sr-only">Six-digit verification code</label>
          <input id="otp-code" required inputMode="numeric" autoComplete="one-time-code" pattern="[0-9]{6}" minLength={6} maxLength={6} value={code} onChange={(event) => setCode(event.target.value.replace(/\D/g, "").slice(0, 6))} placeholder="000000" className="w-full rounded-2xl border border-[var(--kp-soft-pink)] px-4 py-4 text-center font-mono text-2xl tracking-[.5em] outline-none focus:border-[var(--kp-accent)]" />
          {error && <p role="alert" className="text-center text-xs text-red-700">{error}</p>}
          <button type="submit" disabled={loading || code.length !== 6} className="w-full rounded-full bg-[var(--kp-accent)] py-3 text-sm font-semibold text-white disabled:opacity-50">{loading ? "Verifying…" : "Verify and open dashboard"}</button>
        </form>
        <p className="mt-5 text-center text-xs text-[var(--kp-text)]/60">No code? <Link href="/login" className="font-medium text-[var(--kp-accent)] underline">Sign in again to request a new one</Link></p>
      </div>
    </div>
  );
}

"use client";

import { Suspense, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Image from "next/image";
import Link from "next/link";
import { Eye, EyeOff } from "lucide-react";

export default function LoginPage() {
  return <Suspense fallback={<main className="min-h-screen bg-[var(--kp-bg)]" />}><LoginForm /></Suspense>;
}

function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState(() => {
    const reason = searchParams.get("authError");
    if (!reason) return "";
    const googleErrors: Record<string, string> = {
      "google-config": "Google sign-in is not configured yet.",
      "google-state": "Google sign-in expired or its security check failed. Start again.",
      "google-token": "Google rejected the callback. Check the OAuth client secret and exact redirect URI in server logs.",
      "google-email": "Google did not verify this email address.",
      "google-allowlist": "This Google account is not on the admin allowlist.",
      "google-user": "This admin account is missing or inactive in the database.",
      "rate-limit": "Too many verification requests. Wait a few minutes and try again.",
    };
    return googleErrors[reason] || "Google sign-in could not be completed. Check the development terminal or server logs for the reason.";
  });
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Invalid credentials");
        return;
      }
      if (data.mfaRequired) {
        router.push(data.emailSent === false ? "/login/verify?delivery=failed" : "/login/verify");
      } else {
        setError("The server did not request the required verification step.");
      }
    } catch {
      setError("Network error");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="auth-page flex min-h-screen items-center justify-center bg-[var(--cream)] px-4 text-[var(--dark-brown)]">
      <div className="auth-card w-full max-w-md rounded-3xl border border-[var(--gold)]/40 bg-white/90 p-8 shadow-lg backdrop-blur-sm">
        <div className="text-center">
          <Image src="/logo.png" alt="K Pink Studio" width={72} height={72} className="mx-auto rounded-full border border-[var(--gold)]/40" />
          <h1 className="mt-3 font-display text-2xl font-semibold text-[var(--maroon)]">
            KPink Studio Admin
          </h1>
          <p className="mt-1 text-xs text-[var(--dark-brown)]/70">
            Sign in to manage products, orders, and branding
          </p>
        </div>

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          <input
            required
            type="email"
            placeholder="Admin Email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="w-full rounded-2xl border border-[var(--gold)]/40 bg-[var(--cream)]/50 px-4 py-3 text-sm outline-none focus:border-[var(--maroon)]"
          />
          <div className="relative">
            <input
              required
              type={showPassword ? "text" : "password"}
              autoComplete="current-password"
              placeholder="Password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full rounded-2xl border border-[var(--gold)]/40 bg-[var(--cream)]/50 px-4 py-3 pr-12 text-sm outline-none focus:border-[var(--maroon)]"
            />
            <button type="button" onClick={() => setShowPassword((shown) => !shown)} aria-label={showPassword ? "Hide password" : "Show password"} aria-pressed={showPassword} className="absolute inset-y-0 right-3 grid place-items-center text-[var(--dark-brown)]/60">
              {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
            </button>
          </div>
          <div className="-mt-2 text-right"><Link href="/login/forgot-password" className="text-xs font-medium text-[var(--maroon)] underline">Forgot password?</Link></div>
          {error && <p role="alert" className="auth-error rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-700">{error}</p>}
          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-full bg-[var(--maroon)] py-3 text-sm font-semibold text-[var(--cream)] shadow-sm transition-colors hover:bg-[var(--burgundy)] disabled:opacity-50"
          >
            {loading ? "Signing in..." : "Sign In"}
          </button>
        </form>
        <div className="my-5 flex items-center gap-3 text-[10px] uppercase tracking-widest text-[var(--dark-brown)]/45"><span className="h-px flex-1 bg-[var(--gold)]/30" />or<span className="h-px flex-1 bg-[var(--gold)]/30" /></div>
        <a href="/api/auth/google" className="flex w-full items-center justify-center gap-2 rounded-full border border-[var(--gold)]/50 bg-[var(--cream)] py-3 text-sm font-medium text-[var(--maroon)] hover:bg-[var(--blush-pink)]/40"><span aria-hidden="true" className="font-bold text-base">G</span>Continue with Google</a>
      </div>
    </div>
  );
}

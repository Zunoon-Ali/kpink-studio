"use client";

import Image from "next/image";

interface LogoProps {
  variant?: "cream" | "maroon" | "black";
  showTagline?: boolean;
  animate?: boolean;
  className?: string;
}

const PALETTES = {
  cream: { text: "var(--maroon)", sub: "var(--dark-brown)", petal: "#E8789A", gold: "var(--gold)" },
  maroon: { text: "var(--cream)", sub: "var(--blush-pink)", petal: "#F6C9D3", gold: "var(--gold-light)" },
  black: { text: "var(--dark-brown)", sub: "var(--dark-brown)", petal: "#E8789A", gold: "var(--gold)" },
};

export function Logo({
  variant = "cream",
  showTagline = false,
  animate = false,
  className = "",
}: LogoProps) {
  const colors = PALETTES[variant];

  return (
    <div className={`inline-flex items-center gap-2.5 select-none ${animate ? "animate-pulse" : ""} ${className}`}>
      <Image src="/logo.png" alt="" width={44} height={44} className="h-10 w-10 shrink-0 rounded-full border border-[var(--gold)]/45 bg-[var(--cream)] object-cover shadow-sm" />
      <div className="leading-none">
        <span
          className="font-display text-xl font-semibold tracking-tight"
          style={{ color: colors.text }}
        >
          KPink Studio
        </span>
        {showTagline && (
          <span
            className="block text-[9px] font-medium uppercase tracking-[0.22em]"
            style={{ color: colors.sub }}
          >
            Studio · Handmade in Karachi
          </span>
        )}
      </div>
    </div>
  );
}

export function LogoEmblem({ size = 56 }: { size?: number }) {
  return (
    <Image src="/logo.png" width={size} height={size} alt="KPink Studio logo" className="rounded-full border border-[var(--gold)]/50 object-cover shadow-sm" />
  );
}

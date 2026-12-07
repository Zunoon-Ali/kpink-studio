"use client";

import { useEffect, useRef } from "react";
import gsap from "gsap";

interface LogoProps {
  variant?: "cream" | "maroon" | "black";
  showTagline?: boolean;
  animate?: boolean;
  className?: string;
}

const PALETTES = {
  cream: { text: "#6B1F36", sub: "#2B1810", petal: "#E8789A", gold: "#C9A24B" },
  maroon: { text: "#FFF6EF", sub: "#F6C9D3", petal: "#F6C9D3", gold: "#E8D3A0" },
  black: { text: "#120A0C", sub: "#2B1810", petal: "#E8789A", gold: "#C9A24B" },
};

export function Logo({
  variant = "cream",
  showTagline = false,
  animate = false,
  className = "",
}: LogoProps) {
  const stemRef = useRef<SVGPathElement>(null);
  const colors = PALETTES[variant];

  useEffect(() => {
    if (!animate || !stemRef.current) return;
    const len = stemRef.current.getTotalLength();
    gsap.fromTo(
      stemRef.current,
      { strokeDasharray: len, strokeDashoffset: len },
      { strokeDashoffset: 0, duration: 1.1, ease: "power3.out" }
    );
  }, [animate]);

  return (
    <div className={`inline-flex items-center gap-2.5 select-none ${className}`}>
      <svg
        width="36"
        height="36"
        viewBox="0 0 64 64"
        fill="none"
        aria-hidden="true"
      >
        <circle cx="32" cy="32" r="29" stroke={colors.gold} strokeWidth="2" />
        <path
          ref={stemRef}
          d="M22 46V19M22 33L35 20M26 29L36 46"
          stroke={colors.text}
          strokeWidth="3.2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <circle cx="44" cy="18" r="3.6" fill={colors.petal} />
        <circle cx="48" cy="23" r="3.6" fill="#F6C9D3" />
        <circle cx="44" cy="28" r="3.6" fill={colors.petal} />
        <circle cx="40" cy="23" r="3.6" fill="#F6C9D3" />
        <circle cx="44" cy="23" r="2" fill={colors.gold} />
      </svg>
      <div className="leading-none">
        <span
          className="font-display text-xl font-semibold tracking-tight"
          style={{ color: colors.text }}
        >
          KPink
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
    <svg
      width={size}
      height={size}
      viewBox="0 0 64 64"
      fill="none"
      aria-label="KPink Studio Emblem"
    >
      <circle cx="32" cy="32" r="30" fill="#FFF6EF" stroke="#C9A24B" strokeWidth="2" />
      <path
        d="M22 45V19M22 33L34 20M26 29L35 45"
        stroke="#6B1F36"
        strokeWidth="3.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <circle cx="44" cy="18" r="4" fill="#E8789A" />
      <circle cx="48" cy="23" r="4" fill="#F6C9D3" />
      <circle cx="44" cy="28" r="4" fill="#E8789A" />
      <circle cx="39" cy="23" r="4" fill="#F6C9D3" />
      <circle cx="44" cy="23" r="2.2" fill="#C9A24B" />
    </svg>
  );
}

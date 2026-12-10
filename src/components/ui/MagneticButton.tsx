"use client";

import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { useRef } from "react";
import gsap from "gsap";

interface MagneticButtonProps {
  href?: string;
  onClick?: () => void;
  children: React.ReactNode;
  variant?: "primary" | "secondary" | "soft";
  showArrow?: boolean;
  className?: string;
  type?: "button" | "submit";
  magnetic?: boolean;
}

const VARIANTS = {
  primary:
    "bg-[var(--maroon)] text-[var(--cream)] hover:bg-[var(--burgundy)] border border-[var(--maroon)]",
  secondary:
    "bg-transparent text-[var(--maroon)] border border-[var(--gold)] hover:bg-[var(--gold-light)]/25",
  soft: "bg-[var(--blush-pink)] text-[var(--maroon)] border border-[var(--blush-pink)] hover:bg-[var(--rose-pink)] hover:text-white",
};

export function MagneticButton({
  href,
  onClick,
  children,
  variant = "primary",
  showArrow = true,
  className = "",
  type = "button",
  magnetic = true,
}: MagneticButtonProps) {
  const ref = useRef<HTMLDivElement>(null);

  const handleMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const el = ref.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const x = (e.clientX - rect.left - rect.width / 2) * 0.22;
    const y = (e.clientY - rect.top - rect.height / 2) * 0.22;
    gsap.to(el, { x, y, duration: 0.3, ease: "power3.out" });
  };

  const handleLeave = () => {
    if (!ref.current) return;
    gsap.to(ref.current, { x: 0, y: 0, duration: 0.45, ease: "elastic.out(1, 0.5)" });
  };

  const baseClass = `group inline-flex items-center justify-center gap-2.5 rounded-full px-7 py-3.5 text-sm font-medium tracking-wide transition-colors duration-300 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--hot-pink)] ${VARIANTS[variant]} ${className}`;

  const content = (
    <>
      <span>{children}</span>
      {showArrow && (
        <ArrowRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1" />
      )}
    </>
  );

  return (
    <div
      ref={ref}
      onMouseMove={magnetic ? handleMove : undefined}
      onMouseLeave={magnetic ? handleLeave : undefined}
      className="inline-block"
    >
      {href ? (
        <Link href={href} className={baseClass}>
          {content}
        </Link>
      ) : (
        <button type={type} onClick={onClick} className={baseClass}>
          {content}
        </button>
      )}
    </div>
  );
}

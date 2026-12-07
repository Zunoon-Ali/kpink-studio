"use client";

import Image from "next/image";
import { useState } from "react";
import { Flower2 } from "lucide-react";

interface SafeImageProps {
  src: string;
  alt: string;
  fill?: boolean;
  width?: number;
  height?: number;
  sizes?: string;
  className?: string;
  priority?: boolean;
}

export function SafeImage({
  src,
  alt,
  fill,
  width,
  height,
  sizes = "(max-width: 768px) 100vw, 33vw",
  className = "",
  priority = false,
}: SafeImageProps) {
  const [failed, setFailed] = useState(false);

  if (failed || !src) {
    return (
      <div
        className={`flex h-full w-full flex-col items-center justify-center bg-gradient-to-br from-[var(--blush-pink)]/60 via-[var(--cream)] to-[var(--gold-light)]/40 p-4 text-center ${className}`}
      >
        <Flower2 className="h-8 w-8 text-[var(--rose-pink)]" />
        <span className="mt-2 font-script text-sm text-[var(--maroon)]/80">
          {alt}
        </span>
      </div>
    );
  }

  return (
    <Image
      src={src}
      alt={alt}
      fill={fill}
      width={fill ? undefined : width ?? 600}
      height={fill ? undefined : height ?? 750}
      sizes={sizes}
      priority={priority}
      onError={() => setFailed(true)}
      className={className}
    />
  );
}

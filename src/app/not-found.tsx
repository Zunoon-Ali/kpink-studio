import Link from "next/link";
import { Flower2 } from "lucide-react";

export default function NotFound() {
  return (
    <div className="flex min-h-[75vh] flex-col items-center justify-center bg-[var(--cream)] px-6 text-center">
      <Flower2 className="h-12 w-12 animate-bounce text-[var(--rose-pink)]" />
      <h1 className="mt-4 font-display text-4xl font-medium text-[var(--maroon)] sm:text-5xl">
        This petal wandered off
      </h1>
      <p className="mt-3 max-w-md text-sm text-[var(--dark-brown)]/75">
        The page you&apos;re looking for isn&apos;t here, but our handmade
        bouquets are waiting for you.
      </p>
      <Link
        href="/"
        className="mt-8 rounded-full bg-[var(--maroon)] px-7 py-3 text-sm font-medium text-[var(--cream)]"
      >
        Back to Studio
      </Link>
    </div>
  );
}

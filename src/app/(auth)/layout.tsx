import type { Metadata } from "next";
import { ThemeToggle } from "@/components/layout/ThemeToggle";

export const metadata: Metadata = {
  robots: { index: false, follow: false },
  referrer: "no-referrer",
};

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return <><div className="fixed right-4 top-4 z-50"><ThemeToggle /></div>{children}</>;
}

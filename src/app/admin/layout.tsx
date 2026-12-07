import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { getCurrentSession } from "@/lib/auth/session";
import {
  LayoutDashboard,
  Package,
  ShoppingCart,
  Palette,
} from "lucide-react";

export const metadata: Metadata = {
  title: "Admin Dashboard",
  robots: { index: false, follow: false },
};

const ADMIN_NAV = [
  { label: "Dashboard", href: "/admin/dashboard", icon: LayoutDashboard },
  { label: "Products", href: "/admin/products", icon: Package },
  { label: "Orders", href: "/admin/orders", icon: ShoppingCart },
  { label: "Branding", href: "/admin/branding", icon: Palette },
];

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await getCurrentSession();
  if (!session) {
    redirect("/login");
  }

  return (
    <div className="flex min-h-screen bg-[var(--kp-bg)]">
      <aside className="hidden w-64 shrink-0 flex-col border-r border-[var(--kp-soft-pink)] bg-white p-5 md:flex">
        <Link
          href="/admin/dashboard"
          className="font-serif-display text-xl font-semibold text-[var(--kp-accent)]"
        >
          KPink Admin
        </Link>
        <p className="mt-0.5 text-xs text-[var(--kp-text)]/60">
          {session.name} ({session.role})
        </p>

        <nav className="mt-8 flex-1 space-y-1">
          {ADMIN_NAV.map((item) => {
            const Icon = item.icon;
            return (
              <Link
                key={item.href}
                href={item.href}
                className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-[var(--kp-text)]/80 hover:bg-[var(--kp-soft-pink)]/40 hover:text-[var(--kp-accent)]"
              >
                <Icon className="h-4 w-4" />
                {item.label}
              </Link>
            );
          })}
        </nav>

        <Link
          href="/"
          className="mt-4 rounded-xl border border-[var(--kp-soft-pink)] px-3 py-2 text-center text-xs font-medium text-[var(--kp-text)] hover:bg-[var(--kp-cream)]"
        >
          View Storefront →
        </Link>
      </aside>

      <div className="min-w-0 flex-1">
        <nav aria-label="Admin navigation" className="flex gap-2 overflow-x-auto border-b border-[var(--kp-soft-pink)] bg-white px-4 py-3 md:hidden">
          {ADMIN_NAV.map((item) => {
            const Icon = item.icon;
            return <Link key={item.href} href={item.href} className="inline-flex shrink-0 items-center gap-2 rounded-full border border-[var(--kp-soft-pink)] px-3 py-2 text-xs font-medium text-[var(--kp-text)]"><Icon className="h-3.5 w-3.5" />{item.label}</Link>;
          })}
        </nav>
        <main className="p-4 sm:p-8">{children}</main>
      </div>
    </div>
  );
}

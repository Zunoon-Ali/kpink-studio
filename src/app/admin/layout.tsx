import type { Metadata } from "next";
import { Suspense } from "react";
import Link from "next/link";
import Image from "next/image";
import { redirect } from "next/navigation";
import { getCurrentSession } from "@/lib/auth/session";
import {
  LayoutDashboard,
  Package,
  ShoppingCart,
  Palette,
  History,
} from "lucide-react";
import { LogoutButton } from "@/components/admin/LogoutButton";

export const metadata: Metadata = {
  title: "Admin Dashboard",
  robots: { index: false, follow: false },
};

const ADMIN_NAV = [
  { label: "Dashboard", href: "/admin/dashboard", icon: LayoutDashboard },
  { label: "Products", href: "/admin/products", icon: Package },
  { label: "Orders", href: "/admin/orders", icon: ShoppingCart },
  { label: "Branding", href: "/admin/branding", icon: Palette },
  { label: "Activity", href: "/admin/activity", icon: History },
];

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <Suspense fallback={<div className="admin-main min-h-screen p-8" aria-busy="true" />}><AuthenticatedAdminLayout>{children}</AuthenticatedAdminLayout></Suspense>;
}

async function AuthenticatedAdminLayout({ children }: { children: React.ReactNode }) {
  const session = await getCurrentSession();
  if (!session) {
    redirect("/login");
  }

  return (
    <div className="admin-shell flex min-h-screen">
      <aside className="admin-sidebar hidden w-64 shrink-0 flex-col border-r p-5 md:flex">
        <Link
          href="/admin/dashboard"
          className="admin-brand"
        >
          <Image src="/logo.png" alt="" width={38} height={38} />
          <span>K Pink Studio<small>Studio desk</small></span>
        </Link>
        <p className="mt-3 text-xs text-[var(--kp-text)]/60">
          {session.name} ({session.role})
        </p>
        <p className="mt-1 text-xs text-[var(--kp-text)]/55">{session.email}</p>

        <nav className="admin-sidebar-nav mt-8 flex-1 space-y-1" aria-label="Admin sections">
          {ADMIN_NAV.map((item) => {
            const Icon = item.icon;
            return (
              <Link
                key={item.href}
                href={item.href}
                className="flex items-center gap-3 border border-transparent px-3 py-2.5 text-sm font-medium text-[var(--kp-text)]/80 hover:bg-[var(--kp-cream)] hover:text-[var(--kp-accent)]"
              >
                <Icon className="h-4 w-4" />
                {item.label}
              </Link>
            );
          })}
        </nav>

        <Link
          href="/"
          className="mt-4 border border-[var(--kp-line)] px-3 py-3 text-center text-[10px] font-medium uppercase tracking-[.1em] text-[var(--kp-text)] hover:bg-[var(--kp-cream)]"
        >
          View Storefront →
        </Link>
        <LogoutButton />
      </aside>

      <div className="min-w-0 flex-1">
        <nav aria-label="Admin navigation" className="admin-mobile-nav flex gap-2 overflow-x-auto border-b border-[var(--kp-line)] px-4 py-3 md:hidden">
          {ADMIN_NAV.map((item) => {
            const Icon = item.icon;
            return <Link key={item.href} href={item.href} className="inline-flex shrink-0 items-center gap-2 border px-3 py-2 text-xs font-medium text-[var(--kp-text)]"><Icon className="h-3.5 w-3.5" />{item.label}</Link>;
          })}
        </nav>
        <div className="flex justify-end px-4 pt-3 md:hidden"><LogoutButton /></div>
        <main className="admin-main p-4 sm:p-8">{children}</main>
      </div>
    </div>
  );
}

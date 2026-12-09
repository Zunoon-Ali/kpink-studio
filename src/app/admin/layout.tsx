import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { getCurrentSession } from "@/lib/auth/session";
import { LogoutButton } from "@/components/admin/LogoutButton";
import { Logo } from "@/components/brand/Logo";
import {
  LayoutDashboard,
  Package,
  ShoppingCart,
  Palette,
  Type,
  FileText,
  Activity,
} from "lucide-react";

export const instant = false;

export const metadata: Metadata = {
  title: "Admin Dashboard | KPink Studio",
  robots: { index: false, follow: false },
};

const ADMIN_NAV = [
  { label: "Dashboard", href: "/admin/dashboard", icon: LayoutDashboard },
  { label: "Products & Inventory", href: "/admin/products", icon: Package },
  { label: "Orders", href: "/admin/orders", icon: ShoppingCart },
  { label: "Branding & Content", href: "/admin/branding", icon: Palette },
  { label: "Theme & Fonts", href: "/admin/theme", icon: Type },
  { label: "Blogs & Stories", href: "/admin/blogs", icon: FileText },
  { label: "Activity Logs", href: "/admin/activity", icon: Activity },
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
    <div className="flex min-h-screen bg-gradient-to-br from-[#F6C9D3]/50 via-[#FCEEF2] to-[#E8789A]/20 text-[var(--dark-brown)]">
      <aside className="hidden w-64 shrink-0 flex-col border-r border-[var(--gold)]/30 bg-white/80 p-5 backdrop-blur-sm md:flex">
        <Link href="/admin/dashboard" className="block">
          <Logo variant="cream" showTagline />
        </Link>

        <div className="mt-4 rounded-2xl border border-[var(--gold)]/25 bg-[var(--blush-pink)]/25 px-3.5 py-2.5">
          <p className="text-xs font-semibold text-[var(--maroon)]">
            {session.name}
          </p>
          <p className="truncate text-[11px] text-[var(--dark-brown)]/70">
            {session.email}
          </p>
        </div>

        <nav className="mt-6 flex-1 space-y-1.5">
          {ADMIN_NAV.map((item) => {
            const Icon = item.icon;
            return (
              <Link
                key={item.href}
                href={item.href}
                className="flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium text-[var(--dark-brown)]/85 transition-colors hover:bg-[var(--blush-pink)]/45 hover:text-[var(--maroon)]"
              >
                <Icon className="h-4 w-4 text-[var(--rose-pink)]" />
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div className="space-y-2 border-t border-[var(--gold)]/25 pt-4">
          <Link
            href="/"
            className="block rounded-full border border-[var(--gold)]/50 bg-[var(--cream)] px-4 py-2 text-center text-xs font-semibold text-[var(--maroon)] hover:bg-[var(--blush-pink)]/30"
          >
            View Storefront →
          </Link>
          <LogoutButton />
        </div>
      </aside>

      <main className="flex-1 p-6 sm:p-10">{children}</main>
    </div>
  );
}

import type { Metadata } from "next";
import { Suspense } from "react";
import { io } from "next/cache";
import Link from "next/link";
import { redirect } from "next/navigation";
import { getCurrentSession } from "@/lib/auth/session";
import { LogoutButton } from "@/components/admin/LogoutButton";
import { Logo } from "@/components/brand/Logo";
import { ThemeToggle } from "@/components/layout/ThemeToggle";
import { QueryProvider } from "@/providers/QueryProvider";
import {
  LayoutDashboard,
  Package,
  Tags,
  Layers,
  Gift,
  Image as ImageIcon,
  ShoppingCart,
  TicketPercent,
  FileText,
  MessageSquareQuote,
  HelpCircle,
  PanelTop,
  LayoutTemplate,
  Menu as MenuIcon,
  Share2,
  Palette,
  Type,
  Sparkles,
  Activity,
  Star,
  UsersRound,
} from "lucide-react";

export const instant = false;

export const metadata: Metadata = {
  title: "Admin Dashboard | KPink Studio",
  robots: { index: false, follow: false },
};

const ADMIN_NAV: Array<{ group: string; items: Array<{ label: string; href: string; icon: React.ComponentType<{ className?: string }> }> }> = [
  {
    group: "Overview",
    items: [{ label: "Dashboard", href: "/admin/dashboard", icon: LayoutDashboard }],
  },
  {
    group: "Catalog",
    items: [
      { label: "Products & Inventory", href: "/admin/products", icon: Package },
      { label: "Categories", href: "/admin/categories", icon: Tags },
      { label: "Brands", href: "/admin/brands", icon: Tags },
      { label: "Collections", href: "/admin/collections", icon: Layers },
      { label: "Bundles", href: "/admin/bundles", icon: Gift },
      { label: "Media Library", href: "/admin/media", icon: ImageIcon },
    ],
  },
  {
    group: "Sales",
    items: [
      { label: "Orders", href: "/admin/orders", icon: ShoppingCart },
      { label: "Coupons & Discounts", href: "/admin/coupons", icon: TicketPercent },
      { label: "Product Reviews", href: "/admin/reviews", icon: Star },
    ],
  },
  {
    group: "Content",
    items: [
      { label: "Blogs & Stories", href: "/admin/blogs", icon: FileText },
      { label: "Testimonials", href: "/admin/testimonials", icon: MessageSquareQuote },
      { label: "FAQs", href: "/admin/faqs", icon: HelpCircle },
      { label: "Banners", href: "/admin/banners", icon: PanelTop },
      { label: "Process Steps", href: "/admin/process", icon: LayoutTemplate },
      { label: "Homepage Content", href: "/admin/content", icon: Sparkles },
    ],
  },
  {
    group: "Website",
    items: [
      { label: "Navigation", href: "/admin/navigation", icon: MenuIcon },
      { label: "Social Links", href: "/admin/social", icon: Share2 },
      { label: "Branding & Settings", href: "/admin/branding", icon: Palette },
      { label: "Theme & Fonts", href: "/admin/theme", icon: Type },
      { label: "Popup Campaigns", href: "/admin/popup", icon: Sparkles },
    ],
  },
  {
    group: "System",
    items: [
      { label: "Team & Access", href: "/admin/users", icon: UsersRound },
      { label: "Activity Logs", href: "/admin/activity", icon: Activity },
    ],
  },
];

function NavItems({ onNavigate, canManageUsers = true }: { onNavigate?: () => void; canManageUsers?: boolean }) {
  return (
    <nav className="flex-1 space-y-5 overflow-y-auto">
      {ADMIN_NAV.map((group) => ({ ...group, items: group.items.filter((item) => canManageUsers || item.href !== "/admin/users") })).filter((group) => group.items.length > 0).map((group) => (
        <div key={group.group}>
          <p className="mb-1.5 px-3.5 text-[10px] font-semibold uppercase tracking-[0.18em] text-[var(--kp-text)]/45">
            {group.group}
          </p>
          <div className="space-y-1">
            {group.items.map((item) => {
              const Icon = item.icon;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={onNavigate}
                  className="flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium text-[var(--kp-text)]/80 transition-colors hover:bg-[var(--kp-soft-pink)]/50 hover:text-[var(--kp-accent)]"
                >
                  <Icon className="h-4 w-4 shrink-0 text-[var(--kp-accent)]/80" />
                  {item.label}
                </Link>
              );
            })}
          </div>
        </div>
      ))}
    </nav>
  );
}

async function AdminShell({ children }: { children: React.ReactNode }) {
  // Session verification checks JWT expiry (current time) and reads the admin
  // record, so keep it out of the static shell during prerendering.
  await io();
  const session = await getCurrentSession();
  if (!session) {
    redirect("/login");
  }

  return (
    <QueryProvider>
      <div className="admin-shell flex min-h-screen bg-[var(--kp-bg)] text-[var(--kp-text)]">
        <aside className="admin-sidebar sticky top-0 hidden h-screen w-64 shrink-0 flex-col overflow-y-auto overscroll-contain border-r border-[var(--kp-soft-pink)] bg-[var(--kp-cream)]/90 p-5 backdrop-blur-sm lg:flex">
          <Link href="/admin/dashboard" className="block">
            <Logo variant="cream" showTagline />
          </Link>

          <div className="mt-4 rounded-2xl border border-[var(--kp-soft-pink)] bg-[var(--kp-soft-pink)]/40 px-3.5 py-2.5">
            <p className="text-xs font-semibold text-[var(--kp-text)]">{session.name}</p>
            <p className="truncate text-[11px] text-[var(--kp-text)]/60">{session.email}</p>
          </div>

          <div className="my-3 flex justify-end"><ThemeToggle /></div>

          <NavItems canManageUsers={session.role === "ADMIN" || session.role === "SUPER_ADMIN"} />

          <div className="space-y-2 border-t border-[var(--kp-soft-pink)] pt-4">
            <Link
              href="/"
              className="block rounded-full border border-[var(--kp-soft-pink)] bg-[var(--kp-cream)] px-4 py-2 text-center text-xs font-semibold text-[var(--kp-accent)] hover:bg-[var(--kp-soft-pink)]/50"
            >
              View Storefront →
            </Link>
            <LogoutButton />
          </div>
        </aside>

        <div className="flex min-w-0 flex-1 flex-col">
          <header className="sticky top-0 z-40 flex items-center justify-between border-b border-[var(--kp-soft-pink)] bg-[var(--kp-cream)]/90 px-3 py-3 backdrop-blur sm:px-5 lg:hidden">
            <Link href="/admin/dashboard"><Logo variant="cream" /></Link>
            <div className="flex items-center gap-2"><ThemeToggle />
            <details className="relative">
              <summary className="cursor-pointer list-none rounded-full border border-[var(--kp-soft-pink)] px-4 py-2 text-xs font-semibold">Menu</summary>
              <div className="absolute right-0 top-11 z-30 flex max-h-[70vh] w-72 flex-col rounded-2xl border border-[var(--kp-soft-pink)] bg-white p-3 shadow-xl">
                <NavItems canManageUsers={session.role === "ADMIN" || session.role === "SUPER_ADMIN"} />
                <div className="mt-3 space-y-2 border-t border-[var(--kp-soft-pink)] pt-3">
                  <Link href="/" className="block rounded-full border border-[var(--kp-soft-pink)] px-4 py-2 text-center text-xs font-semibold">View Storefront →</Link>
                  <LogoutButton />
                </div>
              </div>
            </details>
            </div>
          </header>
          <main className="admin-main min-w-0 flex-1 p-3 sm:p-5 lg:p-8">{children}</main>
        </div>
      </div>
    </QueryProvider>
  );
}

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-[var(--kp-bg)]" />
      }
    >
      <AdminShell>{children}</AdminShell>
    </Suspense>
  );
}

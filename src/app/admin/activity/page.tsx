import Link from "next/link";
import { Suspense } from "react";
import { io } from "next/cache";
import { prisma } from "@/lib/db/prisma";
import { RouteFallback } from "@/components/RouteFallback";

export const metadata = { title: "Admin Activity", robots: { index: false, follow: false } };
const PAGE_SIZE = 50;

type ActivityProps = { searchParams: Promise<{ date?: string; page?: string }> };

export default function ActivityPage(props: ActivityProps) {
  return <Suspense fallback={<RouteFallback />}><ActivityContent {...props} /></Suspense>;
}

async function ActivityContent({ searchParams }: ActivityProps) {
  await io();
  const params = await searchParams;
  const today = new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Karachi", year: "numeric", month: "2-digit", day: "2-digit" }).format(new Date());
  const requestedDate = /^\d{4}-\d{2}-\d{2}$/.test(params.date || "") ? params.date! : today;
  const parsedStart = new Date(`${requestedDate}T12:00:00.000Z`);
  const date = Number.isNaN(parsedStart.getTime()) || parsedStart.toISOString().slice(0, 10) !== requestedDate ? today : requestedDate;
  const start = new Date(`${date}T00:00:00.000+05:00`);
  const end = new Date(start.getTime() + 24 * 60 * 60 * 1000);
  const pageValue = Number.parseInt(params.page || "1", 10);
  const page = Number.isFinite(pageValue) && pageValue > 0 ? Math.min(pageValue, 10000) : 1;
  const where = { createdAt: { gte: start, lt: end } };
  const [events, total] = await Promise.all([
    prisma.auditLog.findMany({ where, include: { user: { select: { name: true, email: true } } }, orderBy: { createdAt: "desc" }, skip: (page - 1) * PAGE_SIZE, take: PAGE_SIZE }),
    prisma.auditLog.count({ where }),
  ]);
  const pages = Math.max(Math.ceil(total / PAGE_SIZE), 1);
  const dateUrl = `/admin/activity?date=${date}`;
  const time = new Intl.DateTimeFormat("en-PK", { timeZone: "Asia/Karachi", dateStyle: "medium", timeStyle: "short" });

  return (
    <div className="admin-page">
      <header className="admin-page-heading">
        <p className="admin-page-kicker">Accountability</p>
        <h1>Studio activity</h1>
        <p>Sign-ins, sign-outs and recorded admin changes for the selected day.</p>
      </header>
      <section className="admin-panel">
        <form className="flex flex-wrap items-end justify-between gap-4 border-b border-[var(--kp-line)] p-5">
          <label className="grid gap-2 text-xs font-medium text-[var(--kp-text)]/70">Activity date (Karachi)
            <input type="date" name="date" defaultValue={date} max={today} className="rounded-xl border border-[var(--gold)]/40 bg-white px-3 py-2 text-sm text-[var(--dark-brown)]" />
          </label>
          <p className="text-xs text-[var(--dark-brown)]/60">{total} event{total === 1 ? "" : "s"}</p>
          <button className="rounded-full bg-[var(--maroon)] px-5 py-2 text-xs font-semibold text-[var(--cream)] hover:bg-[var(--burgundy)]" type="submit">View day</button>
        </form>
        {events.length ? (
          <ol className="divide-y divide-[var(--kp-line)]">
            {events.map((event) => (
              <li key={event.id} className="grid gap-2 p-5 sm:grid-cols-[150px_1fr_auto] sm:items-start">
                <time className="text-xs text-[var(--kp-text)]/60">{time.format(event.createdAt)}</time>
                <div>
                  <p className="text-sm font-semibold text-[var(--kp-text)]">{event.action.replaceAll("_", " ")}</p>
                  <p className="mt-1 text-xs text-[var(--kp-text)]/65">{event.user?.name || "System / unknown account"}{event.user?.email ? ` · ${event.user.email}` : ""} · {event.entity}{event.entityId ? ` ${event.entityId}` : ""}</p>
                  {event.details && <pre className="mt-2 whitespace-pre-wrap break-words text-[11px] text-[var(--kp-text)]/60">{JSON.stringify(event.details, null, 2)}</pre>}
                </div>
                {event.ipAddress && <span className="font-mono text-[11px] text-[var(--kp-text)]/55">{event.ipAddress}</span>}
              </li>
            ))}
          </ol>
        ) : <p className="p-8 text-sm text-[var(--kp-text)]/60">No activity has been recorded for this day.</p>}
        <nav aria-label="Activity pages" className="flex items-center justify-between border-t border-[var(--kp-line)] p-5 text-sm">
          {page > 1 ? <Link className="text-[var(--kp-accent)] underline" href={`${dateUrl}&page=${page - 1}`}>Newer activity</Link> : <span />}
          <span className="text-xs text-[var(--kp-text)]/60">Page {page} of {pages}</span>
          {page < pages ? <Link className="text-[var(--kp-accent)] underline" href={`${dateUrl}&page=${page + 1}`}>Older activity</Link> : <span />}
        </nav>
      </section>
    </div>
  );
}

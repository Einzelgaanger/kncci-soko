"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState, type ReactNode } from "react";
import { homeFor, useSoko } from "@/lib/store";
import { Glyph } from "@/components/glyphs";
import { SokoMark } from "@/components/mark";
import type { Fraction } from "@/lib/hearing";
import type { Role, UserAccount } from "@/lib/types";

const STATUS_TEXT: Record<string, string> = {
  verified: "Verified",
  submitted: "Submitted",
  in_progress: "In progress",
  not_started: "Not started",
  missing: "Missing",
  expired: "Expired",
  requested: "Requested",
  reviewing: "Reviewing",
  awaiting_member: "Awaiting member",
  introduced: "Introduced",
  continuing: "Continuing",
  closed: "Closed",
  held: "Held",
  open: "Open",
  confirmed: "Confirmed",
  resolved: "Resolved",
  active: "Active",
};

function toneFor(status: string) {
  if (status === "verified" || status === "introduced" || status === "continuing" || status === "confirmed" || status === "resolved" || status === "active") return "lake";
  if (status === "in_progress" || status === "submitted" || status === "reviewing" || status === "awaiting_member" || status === "requested" || status === "open") return "amber";
  if (status === "missing" || status === "expired" || status === "not_started") return "clay";
  return "ink";
}

export function StatusChip({ status }: { status: string }) {
  return (
    <span className={`chip chip-${toneFor(status)}`}>
      <span aria-hidden className="chip-mark" />
      {STATUS_TEXT[status] ?? status.replaceAll("_", " ")}
    </span>
  );
}

export function FractionButton({ fraction, renderNames }: { fraction: Fraction; renderNames: (ids: string[]) => string }) {
  const [open, setOpen] = useState(false);
  return (
    <span>
      <button className="font-display text-xl text-lake underline" onClick={() => setOpen((value) => !value)}>
        {fraction.label}
      </button>
      {open ? <span className="mt-1 block text-sm text-ink">{renderNames(fraction.numerIds)}</span> : null}
    </span>
  );
}

export function SpanPlayer({ start, end, quote }: { start: number; end: number; quote: string }) {
  const [playing, setPlaying] = useState(false);
  return (
    <div className="mt-4">
      <button className="text-sm font-bold text-lake underline" onClick={() => setPlaying(true)}>
        Play {start}s–{end}s
      </button>
      {playing ? <p className="quote-block">{quote}</p> : null}
    </div>
  );
}

export function Tabs({ tabs, current }: { tabs: { id: string; label: string }[]; current: string }) {
  const router = useRouter();
  return (
    <div className="tabbar" role="tablist">
      {tabs.map((tab) => (
        <button
          key={tab.id}
          role="tab"
          aria-selected={current === tab.id}
          className={current === tab.id ? "tab is-on" : "tab"}
          onClick={() => router.replace(`?tab=${tab.id}`)}
        >
          <Glyph name={tab.id} />
          {tab.label}
        </button>
      ))}
    </div>
  );
}

export function Desk({
  allow,
  items,
  mobile,
  children,
}: {
  allow: Role[];
  items: { href: string; label: string; badge?: number }[];
  mobile?: { href: string; label: string; badge?: number }[];
  children: ReactNode;
}) {
  const { user, hydrated, signOut } = useSoko();
  const router = useRouter();
  const pathname = usePathname();
  const [moreOpen, setMoreOpen] = useState(false);
  useEffect(() => {
    if (hydrated && (!user || !allow.includes(user.role))) router.replace("/signin");
  }, [hydrated, user, allow, router]);
  if (!hydrated) return <p className="p-8 text-sm text-muted">Opening Soko…</p>;
  if (!user || !allow.includes(user.role)) return <p className="p-8 text-sm text-muted">Sign in to open this desk.</p>;
  const [who, org] = user.label.split(" · ");
  const primary = mobile ?? items.slice(0, 4);
  const rest = items.filter((item) => !primary.some((link) => link.href === item.href));
  return (
    <div className="portal-shell">
      <a className="skip" href="#main">Skip to main content</a>
      <aside className="sidebar">
        <Link href="/" className="sidebar-brand">
          <SokoMark className="mark mark-sm" />
          <span>Soko</span>
        </Link>
        <div className="sidebar-user">
          <p>{who}</p>
          {org ? <p>{org}</p> : null}
        </div>
        <nav aria-label="Desk">
          {items.map((item) => {
            const on = pathname === item.href || pathname.startsWith(`${item.href}/`);
            return (
              <Link key={item.href} href={item.href} className={on ? "sidebar-nav-link is-active" : "sidebar-nav-link"} aria-current={on ? "page" : undefined}>
                <Glyph name={item.label} />
                <span>{item.label}</span>
                {item.badge ? <span className="nav-badge">{item.badge}</span> : null}
              </Link>
            );
          })}
        </nav>
        <div className="sidebar-foot">
          <button className="linkish sidebar-signout" onClick={() => { signOut(); router.push("/signin"); }}><Glyph name="sign out" /> Sign out</button>
        </div>
      </aside>
      <div className="portal-main">
        <main id="main" className="content-canvas portal-page">{children}</main>
      </div>
      <nav className="mobile-tabs" aria-label="Desk">
        {primary.map((item) => {
          const on = pathname === item.href || pathname.startsWith(`${item.href}/`);
          return (
            <Link key={item.href} href={item.href} className={on ? "is-active" : undefined} aria-current={on ? "page" : undefined}>
              <Glyph name={item.label} />
              {item.label}
            </Link>
          );
        })}
        {rest.length ? (
          <button type="button" aria-expanded={moreOpen} className={moreOpen ? "is-active" : undefined} onClick={() => setMoreOpen((value) => !value)}><Glyph name="more" /> More</button>
        ) : null}
      </nav>
      {moreOpen ? (
        <div className="mobile-more">
          {rest.map((item) => (
            <Link key={item.href} href={item.href} onClick={() => setMoreOpen(false)}><Glyph name={item.label} /> {item.label}</Link>
          ))}
        </div>
      ) : null}
    </div>
  );
}

export function roleHome(user: UserAccount) {
  return homeFor(user.role);
}

export const ISSUE_HUE: Record<string, string> = {
  roads: "#8C5A2E",
  refrigeration: "#2C5C88",
  certification: "#6B4C7A",
  export_documents: "#2F6B4F",
  spoilage: "#A8432F",
  market_access: "#8A6232",
  visibility: "#3E6B62",
  prices: "#8A6232",
  finance: "#3F4F6B",
  packaging: "#6B5A3E",
  power: "#5C6B73",
  water: "#3D6F8A",
  storage: "#6E6248",
  skills: "#4E5E4A",
  security: "#5A4458",
  weather: "#7A6840",
  market_information: "#3E5A62",
};

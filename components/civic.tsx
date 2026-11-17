"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import type { ReactNode } from "react";

const LABELS: Record<string, string> = {
  member: "Member",
  market: "Buyer desk",
  kncci: "KNCCI",
  home: "Today",
  profile: "Profile",
  preview: "Preview",
  offerings: "Offerings",
  demand: "Demand",
  peers: "Peers",
  events: "Events",
  introductions: "Introductions",
  voice: "Voice",
  discover: "Discover",
  assistant: "Assistant",
  requirements: "Requirements",
  floor: "Floor",
  mentorship: "Mentorship",
  business: "Business",
  members: "Members",
  counterparties: "Counterparties",
  hearing: "Hearing",
  reports: "Reports",
  verification: "Verification",
  governance: "Governance",
  signin: "Sign in",
};

export function Emblem() {
  return (
    <span className="emblem-badge" aria-hidden="true">KN</span>
  );
}

export function OfficialBanner() {
  return (
    <div className="gov-banner">
      <div className="gov-width gov-banner-inner">
        <Emblem />
        <p>
          <strong>An official service</strong>
          <span> of the Kenya National Chamber of Commerce and Industry</span>
        </p>
      </div>
    </div>
  );
}

export function ServiceHeader({ action }: { action?: ReactNode }) {
  return (
    <header className="gov-head">
      <div className="gov-org">
        <div className="gov-width gov-org-inner">
          <Link href="/" className="org-lockup">
            <Emblem />
            <span>KNCCI</span>
          </Link>
        </div>
      </div>
      <div className="gov-service">
        <div className="gov-width gov-service-inner">
          <div>
            <Link href="/" className="service-name">Soko</Link>
            <p className="service-line">Member directory and introduction desk</p>
          </div>
          <div className="service-action">{action}</div>
        </div>
      </div>
    </header>
  );
}

export function PhaseBanner() {
  return (
    <div className="phase">
      <div className="gov-width">
        <strong className="phase-tag">Soko</strong>
        <span>Published businesses. Introductions are made by the Kenya National Chamber of Commerce and Industry.</span>
      </div>
    </div>
  );
}

export function Breadcrumbs({ items }: { items?: { href: string; label: string }[] }) {
  const pathname = usePathname();
  const trail = items ?? crumbsFrom(pathname);
  if (trail.length < 2 && pathname === "/") return null;
  return (
    <nav className="crumbs" aria-label="Breadcrumb">
      <ol>
        {trail.map((item, index) => {
          const last = index === trail.length - 1;
          return (
            <li key={item.href}>
              {last ? <span aria-current="page">{item.label}</span> : <Link href={item.href}>{item.label}</Link>}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}

function crumbsFrom(pathname: string) {
  const parts = pathname.split("/").filter(Boolean);
  const trail = [{ href: "/", label: "Home" }];
  let href = "";
  parts.forEach((part) => {
    href += `/${part}`;
    const label = LABELS[part] ?? part.replaceAll("-", " ");
    trail.push({ href, label: label.charAt(0).toUpperCase() + label.slice(1) });
  });
  return trail;
}

export function ServiceFrame({
  children,
  action,
  crumbs,
}: {
  children: ReactNode;
  action?: ReactNode;
  crumbs?: { href: string; label: string }[];
}) {
  return (
    <div>
      <a className="skip" href="#main">Skip to main content</a>
      <OfficialBanner />
      <ServiceHeader action={action} />
      <PhaseBanner />
      <div className="gov-width">
        <Breadcrumbs items={crumbs} />
      </div>
      <main id="main" className="gov-width sheet">
        {children}
      </main>
    </div>
  );
}

export function ErrorSummary({ title = "There is a problem", errors }: { title?: string; errors: { href: string; text: string }[] }) {
  if (!errors.length) return null;
  return (
    <div className="error-summary" role="alert" tabIndex={-1}>
      <h2>{title}</h2>
      <ul>
        {errors.map((error) => (
          <li key={error.href}>
            <a href={error.href}>{error.text}</a>
          </li>
        ))}
      </ul>
    </div>
  );
}

export function Notice({ tone = "info", title, children }: { tone?: "info" | "warning" | "success"; title: string; children: ReactNode }) {
  return (
    <aside className={`notice notice-${tone}`}>
      <h2>{title}</h2>
      <div>{children}</div>
    </aside>
  );
}

export function Steps({ steps, current }: { steps: string[]; current: number }) {
  return (
    <ol className="steps" aria-label="Progress">
      {steps.map((label, index) => (
        <li key={label} className={index < current ? "is-done" : undefined} aria-current={index === current ? "step" : undefined}>
          <span className="step-index">{index + 1}.</span> {label}
        </li>
      ))}
    </ol>
  );
}

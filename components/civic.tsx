"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Stepper } from "@/components/stepper";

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

/* Desk progress (introduction status, voice note): the shared stepper in its compact size. */
export function Steps({ steps, current }: { steps: string[]; current: number }) {
  return (
    <div className="my-5">
      <Stepper size="sm" steps={steps.map((title) => ({ title }))} current={current} />
    </div>
  );
}

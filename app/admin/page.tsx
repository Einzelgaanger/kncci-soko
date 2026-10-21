"use client";

import Link from "next/link";
import { InquiryCard } from "@/components/records";
import { PageIntro, Panel, Stat } from "@/components/ui";
import { actors, mentors } from "@/lib/data";
import { inquiryLabel, num } from "@/lib/format";
import { placementInsight } from "@/lib/insights";
import { readiness } from "@/lib/match";
import { useSoko } from "@/lib/store";
import { INQUIRY_FLOW, SECTORS } from "@/lib/types";

export default function AdminHome() {
  const { businesses, inquiries, feedback, briefs, appointments, mentorRequests, registrations } = useSoko();
  const verified = businesses.filter((item) => item.verified === "verified").length;
  const pending = businesses.filter((item) => item.verified === "pending").length;
  const needs = businesses.filter((item) => item.verified === "needs-info").length;
  const offerings = businesses.reduce((sum, business) => sum + business.products.length, 0);
  const docGaps = businesses.reduce(
    (sum, business) => sum + business.documents.filter((doc) => doc.status !== "verified").length,
    0,
  );
  const raising = businesses.filter((business) => business.investment.seeking).length;
  const averageReadiness = Math.round(
    businesses.reduce((sum, business) => sum + readiness(business).score, 0) / Math.max(1, businesses.length),
  );
  const open = inquiries.filter((item) => item.status !== "closed").length;
  const moving = inquiries.filter((item) => item.status === "progressing" || item.status === "in-conversation").length;
  const placement = placementInsight(businesses);
  const far = placement.find((row) => row.distance === "far");
  const entrance = placement.find((row) => row.distance === "entrance");

  const sets = [
    {
      href: "/admin/members",
      label: "Member profiles",
      value: String(businesses.length),
      note: `${verified} verified · ${pending} pending · ${needs} need information`,
    },
    {
      href: "/admin/members",
      label: "Offerings on file",
      value: String(offerings),
      note: `${raising} members open to investment · readiness averages ${averageReadiness}`,
    },
    {
      href: "/admin/intelligence",
      label: "Demand briefs",
      value: String(actors.length + briefs.length),
      note: `${actors.length} standing parties · ${briefs.length} briefs filed from the match desk`,
    },
    {
      href: "/admin/intelligence",
      label: "Document gaps",
      value: String(docGaps),
      note: "Status only. The file stays with the member until an introduction.",
    },
    {
      href: "/admin/events",
      label: "Meetings",
      value: String(appointments.length),
      note: `${registrations.length} registration${registrations.length === 1 ? "" : "s"} for the next event`,
    },
    {
      href: "/admin/events",
      label: "Uhuru contacts",
      value: num(businesses.reduce((sum, business) => sum + business.uhuru.contacts, 0)),
      note: `Entrance stands averaged ${entrance?.average}. Far stands averaged ${far?.average}.`,
    },
    {
      href: "/admin/feedback",
      label: "Event research",
      value: String(feedback.length),
      note: "Reflections kept for evaluation. The marketplace itself is the profiles.",
    },
    {
      href: "/admin/members",
      label: "Mentorship asked",
      value: String(mentorRequests.length),
      note: mentorRequests.length
        ? mentorRequests.map((id) => mentors.find((mentor) => mentor.id === id)?.name).filter(Boolean).join(", ")
        : "No requests on the book",
    },
  ];

  return (
    <div>
      <PageIntro
        kicker="KNCCI data system"
        title="The whole record, in one desk."
        lede="Members, demand, introductions, meetings, event outcomes and research sit here together. KNCCI uses them to verify, introduce, place stands and see where a programme is needed. After an introduction, the commercial conversation continues between the parties."
      />

      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        {sets.map((item) => (
          <Link key={item.label} href={item.href} className="rounded-3xl border border-line bg-paper px-4 py-4 hover:border-brass">
            <p className="text-sm text-muted">{item.label}</p>
            <p className="mt-1 font-display text-3xl tracking-tight">{item.value}</p>
            <p className="mt-1 text-xs leading-relaxed text-muted">{item.note}</p>
          </Link>
        ))}
      </div>

      <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <Stat label="Open introductions" value={String(open)} note={`${moving} already in conversation or moving`} />
        <Stat label="Sectors on the register" value={String(SECTORS.length)} note="Supply is read by sector, not as one list" />
        <Stat label="Outside parties" value={String(actors.length)} note="Buyers, investors and partners" />
        <Stat label="Saved briefs" value={String(briefs.length)} note="Requirements the match desk has filed" />
      </div>

      <div className="mt-4 grid gap-3 sm:grid-cols-5">
        {INQUIRY_FLOW.map((status) => (
          <div key={status} className="rounded-2xl border border-line bg-paper px-3 py-3 text-sm">
            <div className="text-muted">{inquiryLabel(status)}</div>
            <div className="font-display text-2xl">{inquiries.filter((item) => item.status === status).length}</div>
          </div>
        ))}
      </div>

      <Panel className="mt-6">
        <p className="text-[11px] uppercase tracking-[0.16em] text-brassink">What the last floor actually produced</p>
        <h2 className="mt-2 max-w-3xl font-display text-4xl leading-tight">
          Elgon Dairy left with 1 opportunity. Rift Harvest left with 30 contacts.
        </h2>
        <p className="mt-3 max-w-3xl text-sm leading-relaxed text-muted">
          Same three days at Uhuru Gardens. Stands near the entrance averaged {entrance?.average} contacts. Stands far from it averaged {far?.average}.
          Honey businesses were scattered across halls, so a buyer who found one supplier still had to walk the venue for the next.
        </p>
        <Link href="/admin/events" className="mt-4 inline-block text-sm text-canopy">
          Open the event record and the floor
        </Link>
      </Panel>

      <div className="mt-6 grid gap-4 lg:grid-cols-3">
        <Panel>
          <h2 className="font-display text-2xl">Where to work</h2>
          <ul className="mt-3 space-y-2 text-sm">
            <li><Link className="text-canopy" href="/admin/members">Verify members and read each profile</Link></li>
            <li><Link className="text-canopy" href="/admin/intelligence">Compare demand with supply and readiness</Link></li>
            <li><Link className="text-canopy" href="/admin/events">Read placement, meetings and the next registration</Link></li>
            <li><Link className="text-canopy" href="/admin/feedback">Read event research by theme</Link></li>
            <li><Link className="text-canopy" href="/">See the marketplace members publish</Link></li>
          </ul>
          <p className="mt-4 text-sm text-muted">
            {mentorRequests.length === 0
              ? "No mentorship requests yet."
              : `Mentorship asked: ${mentorRequests.map((id) => mentors.find((item) => item.id === id)?.name).filter(Boolean).join(", ")}.`}
          </p>
        </Panel>
        <div className="space-y-4 lg:col-span-2">
          <h2 className="font-display text-2xl">Introduction queue</h2>
          {inquiries.map((inquiry) => (
            <InquiryCard key={inquiry.id} inquiry={inquiry} audience="admin" />
          ))}
        </div>
      </div>
    </div>
  );
}

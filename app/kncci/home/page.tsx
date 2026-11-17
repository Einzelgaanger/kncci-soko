"use client";

import Link from "next/link";
import { StatusChip } from "@/components/chrome";
import { PageHeader, PortalSection, StatCard } from "@/components/portal";
import { hearingReport } from "@/lib/hearing";
import { useSoko } from "@/lib/store";

export default function KncciHome() {
  const { state } = useSoko();
  const waiting = state.introRequests.filter((item) => item.status === "requested" || item.status === "reviewing" || item.status === "awaiting_member");
  const report = hearingReport(state.sections, state.gazetteer);
  const open = state.disagreements.filter((item) => item.status === "open");
  const nameOf = (id: string) => state.members.find((member) => member.id === id)?.name ?? id;
  const partyOf = (id: string) => state.counterparties.find((party) => party.id === id)?.org ?? id;
  return (
    <>
      <PageHeader title="Kenya National Chamber of Commerce and Industry" subtitle="The national secretariat desk. Introductions in motion, and what members have said about roads, cold chain, and certificates." />
      <div className="portal-metrics">
        <StatCard label="Introductions waiting" value={waiting.length} href="/kncci/introductions" />
        <StatCard label="Bee farmers in speech" value={report.honey.size} detail={`Roads ${report.honeyRoads.label}`} tone="gold" href="/kncci/hearing?tab=industry" />
        <StatCard label="Speech and profile disagree" value={open.length} tone="red" href="/kncci/verification" />
      </div>
      <div className="desk-split">
        <PortalSection title="Introductions in motion" desc="A name opens only after both sides accept.">
          {waiting.length === 0 ? (
            <p className="desk-empty">No introduction is waiting.</p>
          ) : (
            waiting.map((item) => (
              <Link key={item.id} href={`/kncci/introductions?id=${item.id}`} className="desk-row">
                <span>
                  <strong>{partyOf(item.counterpartyId)}</strong>
                  <span className="stat-detail">{item.memberIds.map(nameOf).join(", ")}</span>
                </span>
                <StatusChip status={item.status} />
              </Link>
            ))
          )}
        </PortalSection>
        <PortalSection title="What the floor said" desc="Each line is speakers, counted once.">
          <Link href="/kncci/hearing?tab=place" className="desk-row">
            <span>Baringo, roads</span>
            <strong>{report.baringoRoads.label}</strong>
          </Link>
          <Link href="/kncci/hearing?tab=place" className="desk-row">
            <span>Kisumu, refrigeration</span>
            <strong>{report.kisumuCold.label}</strong>
          </Link>
          <Link href="/kncci/hearing?tab=map" className="desk-row">
            <span>Roads, every speaker</span>
            <strong>{report.nationalRoads.label}</strong>
          </Link>
          <Link href="/kncci/reports" className="desk-row">
            <span>Open the full brief</span>
            <strong>{report.sections} sections</strong>
          </Link>
        </PortalSection>
      </div>
    </>
  );
}

"use client";

import Link from "next/link";
import { PageHeader, PortalSection, StatCard } from "@/components/portal";
import { DotStrip } from "@/components/viz/dot-strip";
import { placementBanner, bandSummary, placementMeans } from "@/lib/placement";
import { readinessStage } from "@/lib/match";
import { useState } from "react";
import { eventPhase } from "@/lib/access";
import { BAND_LABELS, displayEventName, showDates } from "@/lib/read";
import { useSoko } from "@/lib/store";

const BANDS = ["near", "middle", "far"] as const;

export default function EventsPage() {
  const { state } = useSoko();
  const [eventId, setEventId] = useState("uhuru-2026");
  const event = state.events.find((item) => item.id === eventId);
  const phase = event ? eventPhase(event.dates) : "past";
  const means = placementMeans(state.stands, eventId);
  const bands = bandSummary(eventId, state.stands, state.members);
  const stands = state.stands.filter((stand) => stand.eventId === eventId);
  const standCount = stands.length;

  return (
    <>
      <PageHeader
        title={event ? displayEventName(event.name) : "Events"}
        subtitle={`${event ? showDates(event.dates) : ""}${event?.venue ? ` · ${event.venue}` : ""} · ${phase}. Contacts in three days, set beside readiness, so placement is not mistaken for quality.`}
      />
      <div className="mb-4 flex flex-wrap gap-2">
        {state.events.map((item) => (
          <button
            key={item.id}
            className={item.id === eventId ? "btn-pill btn-pill--sm" : "btn-pill btn-pill--ghost btn-pill--sm"}
            onClick={() => setEventId(item.id)}
          >
            {displayEventName(item.name)}
          </button>
        ))}
      </div>
      {eventId === "uhuru-2026" ? (
        <p className="portal-callout">{placementBanner}</p>
      ) : (
        <p className="portal-callout">
          {standCount} stands. Placement, readiness and sector sit in one table. That does not show that a stand near the entrance is a better business.
          {phase === "past" && !stands.some((stand) => stand.contacts3Days != null) ? " Contact counts were not recorded." : ""}
        </p>
      )}
      <PortalSection title="Bands and readiness" desc="Dots are stands coloured by readiness stage; the mean line uses contacts filed after the floor closed.">
        <DotStrip rows={bands} means={means} />
      </PortalSection>
      <div className="portal-metrics">
        {means.map((row) => (
          <StatCard
            key={row.band}
            label={row.band === "near" ? "Near the entrance" : row.band === "middle" ? "Middle of the floor" : "Far from the entrance"}
            value={row.mean}
            context={`${row.contacts.join(" + ")} ÷ ${row.n} stands · readiness mix in strip above`}
            tone={row.band === "far" ? "gold" : "lime"}
          />
        ))}
      </div>
      <PortalSection title="Stands by distance" desc="Each band lists its stands with contacts filed in the three days after the floor closed.">
        <div className="table-wrap">
          <table className="obj-table band-table">
            <colgroup>
              <col style={{ width: "38%" }} />
              <col style={{ width: "18%" }} />
              <col style={{ width: "10%" }} />
              <col style={{ width: "18%" }} />
              <col style={{ width: "16%" }} />
            </colgroup>
            <thead>
              <tr>
                <th>Business</th>
                <th>Sector</th>
                <th>Hall</th>
                <th>Contacts in 3 days</th>
                <th>Readiness</th>
              </tr>
            </thead>
            {BANDS.map((band) => {
              const rows = stands.filter((stand) => stand.distanceBand === band);
              if (!rows.length) return null;
              return (
                <tbody key={band}>
                  <tr className="band-table__group">
                    <th colSpan={5}>{BAND_LABELS[band]}</th>
                  </tr>
                  {rows.map((stand) => {
                    const member = state.members.find((item) => item.id === stand.memberId);
                    return (
                      <tr key={stand.memberId}>
                        <td>{member ? <Link href={`/kncci/members/${member.id}`}>{member.name}</Link> : stand.memberId}</td>
                        <td className="capitalize">{stand.sector}</td>
                        <td>{stand.hall}</td>
                        <td className="num">{stand.contacts3Days ?? "—"}</td>
                        <td>{member ? `Stage ${readinessStage(member)}` : "—"}</td>
                      </tr>
                    );
                  })}
                </tbody>
              );
            })}
          </table>
        </div>
      </PortalSection>
      <PortalSection title="Other floors" desc="Stands already assigned. Contacts are blank until the event has run.">
        <div className="table-wrap">
          <table className="obj-table">
            <thead>
              <tr>
                <th>Event</th>
                <th>Business</th>
                <th>Sector</th>
                <th>Hall</th>
                <th>Band</th>
                <th>Stage</th>
              </tr>
            </thead>
            <tbody>
              {state.stands
                .filter((stand) => stand.eventId !== eventId)
                .map((stand) => {
                  const member = state.members.find((item) => item.id === stand.memberId);
                  const booked = state.events.find((item) => item.id === stand.eventId);
                  return (
                    <tr key={`${stand.eventId}-${stand.memberId}`}>
                      <td>{booked ? displayEventName(booked.name) : stand.eventId}</td>
                      <td>{member?.name ?? stand.memberId}</td>
                      <td className="capitalize">{stand.sector}</td>
                      <td>
                        {stand.hall}
                        {stand.stand ? ` · ${stand.stand}` : ""}
                      </td>
                      <td className="first-letter:uppercase">{stand.distanceBand}</td>
                      <td>{member ? `Stage ${readinessStage(member)}` : "—"}</td>
                    </tr>
                  );
                })}
            </tbody>
          </table>
        </div>
      </PortalSection>
    </>
  );
}
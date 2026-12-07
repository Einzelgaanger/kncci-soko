"use client";

import Link from "next/link";
import { PageHeader, PortalSection, StatCard } from "@/components/portal";
import { DotStrip } from "@/components/viz/dot-strip";
import { placementBanner, bandSummary, placementMeans } from "@/lib/placement";
import { readinessStage } from "@/lib/match";
import { useState } from "react";
import { eventPhase } from "@/lib/access";
import { useSoko } from "@/lib/store";

const BANDS = ["near", "middle", "far"] as const;

function showDates(value: string) {
  const [startRaw, endRaw] = value.split("/");
  const start = new Date(`${startRaw}T00:00:00Z`);
  const end = new Date(`${endRaw}T00:00:00Z`);
  if (Number.isNaN(start.getTime()) || Number.isNaN(end.getTime())) return value;
  const month = end.toLocaleString("en-GB", { month: "short", timeZone: "UTC" });
  if (start.getUTCMonth() === end.getUTCMonth()) return `${start.getUTCDate()}–${end.getUTCDate()} ${month} ${end.getUTCFullYear()}`;
  return value;
}

function displayEventName(name: string) {
  return name.replace(/\s*\(sample\)\s*/gi, "").trim();
}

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
    <div>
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
      {BANDS.map((band) => (
        <section key={band} className="mt-10">
          <h2 className="text-2xl capitalize">{band}</h2>
          <table className="obj-table">
            <thead>
              <tr>
                <th>Business</th>
                <th>Sector</th>
                <th>Hall</th>
                <th>Contacts in 3 days</th>
                <th>Readiness</th>
              </tr>
            </thead>
            <tbody>
              {stands
                .filter((stand) => stand.distanceBand === band)
                .map((stand) => {
                  const member = state.members.find((item) => item.id === stand.memberId);
                  return (
                    <tr key={stand.memberId}>
                      <td className="font-display text-xl">
                        {member ? <Link href={`/kncci/members/${member.id}`}>{member.name}</Link> : stand.memberId}
                      </td>
                      <td className="capitalize">{stand.sector}</td>
                      <td>{stand.hall}</td>
                      <td>{stand.contacts3Days ?? "—"}</td>
                      <td>{member ? `Stage ${readinessStage(member)}` : "—"}</td>
                    </tr>
                  );
                })}
            </tbody>
          </table>
        </section>
      ))}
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
                      <td>{stand.distanceBand}</td>
                      <td>{member ? `Stage ${readinessStage(member)}` : "—"}</td>
                    </tr>
                  );
                })}
            </tbody>
          </table>
        </div>
      </PortalSection>
    </div>
  );
}
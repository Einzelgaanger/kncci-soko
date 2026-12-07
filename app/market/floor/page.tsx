"use client";

import Link from "next/link";
import { PageHeader, PortalSection, StatCard } from "@/components/portal";
import { placementBanner, bandSummary } from "@/lib/placement";
import { readinessStage } from "@/lib/match";
import { BAND_LABELS, displayEventName, monthlyKg, showDates } from "@/lib/read";
import { useSoko } from "@/lib/store";

export default function FloorPage() {
  const { state } = useSoko();
  const events = state.events.filter((event) => state.stands.some((stand) => stand.eventId === event.id));
  const stands = state.stands.length;
  const halls = new Set(state.stands.map((stand) => `${stand.eventId}:${stand.hall}`)).size;
  return (
    <>
      <PageHeader title="Trade floors" subtitle="Hall, distance, and sector sit together. Distance is not a judgement of the business." />
      <div className="portal-metrics">
        <StatCard label="Events with stands" value={events.length} />
        <StatCard label="Stands" value={stands} />
        <StatCard label="Halls" value={halls} />
        <StatCard label="With a contact count" value={state.stands.filter((stand) => stand.contacts3Days != null).length} detail="Three-day counts, where the floor has closed" />
      </div>
      {events.map((event) => {
        const rows = state.stands.filter((stand) => stand.eventId === event.id);
        const sectors = [...new Set(rows.map((stand) => stand.sector))].sort();
        const bands = bandSummary(event.id, rows, state.members);
        return (
          <PortalSection key={event.id} title={displayEventName(event.name)} desc={`${showDates(event.dates)} · ${event.venue} · ${rows.length} ${rows.length === 1 ? "stand" : "stands"} · ${sectors.length} ${sectors.length === 1 ? "sector" : "sectors"}`}>
            <p className="text-sm text-muted">{placementBanner}</p>
            <div className="prop-grid">
              {bands.map((band) => (
                <div key={band.band} className="prop">
                  <span>{BAND_LABELS[band.band] ?? band.band}</span>
                  <strong>{band.sumText}</strong>
                </div>
              ))}
            </div>
            <div className="table-wrap">
              <table className="obj-table">
                <thead><tr><th>Stand</th><th>Business</th><th>Sector</th><th>Hall</th><th>Distance</th><th className="num">kg / month</th><th className="num">Stage</th><th className="num">Contacts</th></tr></thead>
                <tbody>
                  {rows.map((stand) => {
                    const member = state.members.find((item) => item.id === stand.memberId);
                    return (
                      <tr key={`${stand.eventId}-${stand.memberId}`}>
                        <td className="mono">{stand.stand ?? "—"}</td>
                        <td>{member ? <Link href={`/market/business/${member.id}`}>{member.name}</Link> : stand.memberId}</td>
                        <td className="capitalize">{stand.sector}</td>
                        <td>{stand.hall}</td>
                        <td className="first-letter:uppercase">{stand.distanceBand}</td>
                        <td className="num">{member && monthlyKg(member) ? monthlyKg(member).toLocaleString("en-GB") : "—"}</td>
                        <td className="num">{member ? readinessStage(member) : "—"}</td>
                        <td className="num">{stand.contacts3Days ?? "—"}</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </PortalSection>
        );
      })}
    </>
  );
}

"use client";

import { PageHeader, PortalSection, StatCard } from "@/components/portal";
import { placementMeans } from "@/lib/placement";
import { BAND_LABELS, displayEventName, showDates } from "@/lib/read";
import { useSoko } from "@/lib/store";

export default function MemberEvents() {
  const { state, user } = useSoko();
  const stands = state.stands.filter((stand) => stand.memberId === user?.memberId);
  const counted = stands.filter((stand) => stand.contacts3Days != null);
  return (
    <>
      <PageHeader title="Events" subtitle="Your stand, the hall, and how the three-day contact count sits against the other stands in the same distance band." />
      <div className="portal-metrics">
        <StatCard label="Stands" value={stands.length} />
        <StatCard label="With a count" value={counted.length} />
        <StatCard label="Contacts" value={counted.reduce((sum, stand) => sum + (stand.contacts3Days ?? 0), 0)} detail="Sum of the closed floors" />
        <StatCard label="Not yet counted" value={stands.filter((stand) => stand.contacts3Days == null).length} tone="gold" />
      </div>
      <PortalSection title="Where you stand" desc="The band average is the other stands at the same distance, including yours. It does not say the entrance is a better business.">
        <div className="table-wrap">
          <table className="obj-table">
            <thead><tr><th>Event</th><th>When</th><th>Hall</th><th>Distance</th><th>Your contacts</th><th>Band average</th><th>Stands in band</th></tr></thead>
            <tbody>
              {stands.map((stand) => {
                const event = state.events.find((item) => item.id === stand.eventId);
                const band = placementMeans(state.stands, stand.eventId).find((row) => row.band === stand.distanceBand);
                return (
                  <tr key={stand.eventId}>
                    <td>{event ? displayEventName(event.name) : stand.eventId}</td>
                    <td className="whitespace-nowrap">{event ? showDates(event.dates) : "—"}</td>
                    <td>{stand.hall}</td>
                    <td>{BAND_LABELS[stand.distanceBand] ?? stand.distanceBand}</td>
                    <td className="num">{stand.contacts3Days ?? "—"}</td>
                    <td className="num">{band && band.n ? band.mean : "—"}</td>
                    <td className="num">{band && band.n ? band.n : "—"}</td>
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

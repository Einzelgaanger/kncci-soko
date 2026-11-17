"use client";

import { placementBanner, placementMeans } from "@/lib/placement";
import { readinessStage } from "@/lib/match";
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

export default function EventsPage() {
  const { state } = useSoko();
  const eventId = "uhuru-2026";
  const event = state.events.find((item) => item.id === eventId);
  const means = placementMeans(state.stands, eventId);
  const stands = state.stands.filter((stand) => stand.eventId === eventId);
  return (
    <div>
      <p className="kicker">{event ? showDates(event.dates) : ""}{event?.venue ? ` · ${event.venue}` : ""}</p>
      <h1 className="mt-2">{event?.name ?? "Events"}</h1>
      <p className="mt-4 max-w-2xl font-display text-2xl leading-snug">{placementBanner}</p>
      <div className="stat-row max-w-3xl">
        {means.map((row) => (
          <div key={row.band} className="stat">
            <p className="kicker">{row.band === "near" ? "Near the entrance" : row.band === "middle" ? "Middle of the floor" : "Far from the entrance"}</p>
            <p className="figure mt-3">{row.mean}</p>
            <p className="mt-2 text-sm text-muted">{row.contacts.join(" + ")} ÷ {row.n} stands</p>
          </div>
        ))}
      </div>
      {BANDS.map((band) => (
        <section key={band} className="mt-10">
          <h2 className="text-2xl capitalize">{band}</h2>
          <table className="stand-table">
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
              {stands.filter((stand) => stand.distanceBand === band).map((stand) => {
                const member = state.members.find((item) => item.id === stand.memberId);
                return (
                  <tr key={stand.memberId}>
                    <td className="font-display text-xl">{member?.name ?? stand.memberId}</td>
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
    </div>
  );
}

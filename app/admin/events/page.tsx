"use client";

import { FloorExperience } from "@/components/floor-experience";
import { PageIntro, Panel, Pill } from "@/components/ui";
import { actors, businesses as seedBusinesses, events } from "@/lib/data";
import { distanceLabel } from "@/lib/format";
import { placementInsight } from "@/lib/insights";
import { useSoko } from "@/lib/store";

export default function AdminEventsPage() {
  const { businesses, appointments } = useSoko();
  const ranked = [...seedBusinesses].sort((a, b) => b.uhuru.contacts - a.uhuru.contacts);
  const max = ranked[0]?.uhuru.contacts ?? 1;
  const placement = placementInsight(seedBusinesses);
  const past = events.find((item) => item.status === "completed");
  const upcoming = events.find((item) => item.status === "upcoming");

  return (
    <div>
      <PageIntro
        kicker="Events & outcomes"
        title="Count the conversations, not only the attendance."
        lede="A contact is a logged conversation. A meeting is a scheduled sit-down. An opportunity is a follow-up the member says is still alive. The next floor plan should be able to show whether those numbers moved."
      />
      <Panel>
        <p className="text-sm text-muted">{past?.name} · {past?.dates}</p>
        <ul className="mt-4 space-y-2.5">
          {ranked.map((business) => (
            <li key={business.id} className="grid grid-cols-[8.5rem_1fr_auto] items-center gap-3 text-sm">
              <span className="truncate">{business.shortName}</span>
              <span className="h-2 rounded-full bg-[#efe7da]">
                <span
                  className={`block h-2 rounded-full ${business.uhuru.distance === "far" ? "bg-clay" : business.uhuru.distance === "middle" ? "bg-brass" : "bg-canopy"}`}
                  style={{ width: `${Math.max(4, (business.uhuru.contacts / max) * 100)}%` }}
                />
              </span>
              <span className="tabular-nums text-muted">
                {business.uhuru.contacts} contacts · {business.uhuru.opportunities} live
              </span>
            </li>
          ))}
        </ul>
        <div className="mt-4 grid gap-2 sm:grid-cols-3">
          {placement.map((row) => (
            <div key={row.distance} className="rounded-2xl bg-cream px-3 py-2 text-sm">
              <div className="text-muted">{distanceLabel(row.distance)}</div>
              <div className="font-display text-2xl">{row.average}</div>
              <div className="text-xs text-muted">{row.stands} stands, average contacts</div>
            </div>
          ))}
        </div>
        <p className="mt-4 text-sm leading-relaxed text-muted">
          The pattern is strong enough to change the next floor. It is not, on its own, proof that placement caused every result. Readiness and product differed too. Soko keeps both in view so the secretariat can ask a better question next time.
        </p>
      </Panel>

      <h2 className="mb-3 mt-8 font-display text-3xl">{upcoming?.name}</h2>
      <p className="mb-4 max-w-3xl text-sm text-muted">{upcoming?.summary}</p>
      <FloorExperience businesses={businesses} />

      <h2 className="mb-3 mt-8 font-display text-3xl">Meetings already on the book</h2>
      <div className="space-y-3">
        {appointments.map((item) => {
          const business = businesses.find((row) => row.id === item.businessId);
          const actor = actors.find((row) => row.id === item.actorId);
          return (
            <Panel key={item.id}>
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <h3 className="font-display text-2xl">
                    {actor?.org} and {business?.shortName}
                  </h3>
                  <p className="text-sm text-muted">{item.slot}</p>
                  <p className="mt-2 text-sm">{item.purpose}</p>
                </div>
                <Pill tone={item.status === "confirmed" ? "good" : "brass"}>{item.status}</Pill>
              </div>
            </Panel>
          );
        })}
      </div>
    </div>
  );
}

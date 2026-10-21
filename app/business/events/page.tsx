"use client";

import { PageIntro, Panel, Button, Pill } from "@/components/ui";
import { actors, events } from "@/lib/data";
import { distanceLabel } from "@/lib/format";
import { useSoko } from "@/lib/store";

export default function BusinessEventsPage() {
  const { sessionBusiness, appointments, registrations, registerEvent, confirmAppointment } = useSoko();
  const upcoming = events.find((item) => item.status === "upcoming");
  const past = events.find((item) => item.status === "completed");
  const registered = upcoming ? registrations.includes(upcoming.id) : false;
  const meetings = appointments.filter((item) => item.businessId === sessionBusiness.id);
  const missing = sessionBusiness.documents.filter((doc) => doc.status === "missing");

  return (
    <div>
      <PageIntro
        kicker="Events & meetings"
        title="The stand is no longer the only way to be found."
        lede="Soko places Savanna Gold with the other honey businesses and keeps the meetings that were agreed before the doors open."
      />
      <div className="grid gap-4 lg:grid-cols-2">
        <Panel>
          <p className="text-[11px] uppercase tracking-[0.16em] text-brassink">Upcoming</p>
          <h2 className="mt-1 font-display text-3xl">{upcoming?.name}</h2>
          <p className="mt-2 text-sm text-muted">
            {upcoming?.dates} · {upcoming?.venue}, {upcoming?.place}
          </p>
          <p className="mt-3 text-sm leading-relaxed">{upcoming?.summary}</p>
          <p className="mt-3 text-sm">Your hall is Hall {sessionBusiness.hall} · Honey & apiculture.</p>
          {registered ? (
            <p className="mt-4 text-sm text-canopy">Registered. KNCCI has you on the sector floor.</p>
          ) : (
            <Button className="mt-4" onClick={() => upcoming && registerEvent(upcoming.id)}>
              Register the business
            </Button>
          )}
          <ul className="mt-5 space-y-2 text-sm">
            <li>{sessionBusiness.verified === "verified" ? "Membership is verified." : "Membership still needs secretariat attention."}</li>
            <li>Monthly volumes are on the catalogue.</li>
            <li>{missing.length ? `${missing.length} documents are still missing.` : "No documents are marked missing."}</li>
            <li>{meetings.length} meeting{meetings.length === 1 ? "" : "s"} on the Mombasa book.</li>
          </ul>
        </Panel>
        <Panel>
          <p className="text-[11px] uppercase tracking-[0.16em] text-brassink">Last time, {past?.name}</p>
          <p className="mt-3 font-display text-4xl">{sessionBusiness.uhuru.contacts} contacts</p>
          <p className="mt-2 text-sm leading-relaxed text-muted">
            {sessionBusiness.uhuru.meetings} meetings and {sessionBusiness.uhuru.opportunities} opportunity still alive afterwards.
            The stand was {distanceLabel(sessionBusiness.uhuru.distance).toLowerCase()}, in Hall {sessionBusiness.uhuru.legacyHall}, away from the other honey businesses.
          </p>
        </Panel>
      </div>
      <div className="mt-4 space-y-3">
        {meetings.map((item) => {
          const actor = actors.find((person) => person.id === item.actorId);
          return (
            <Panel key={item.id}>
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <h3 className="font-display text-2xl">{actor?.org}</h3>
                  <p className="text-sm text-muted">
                    {actor?.person} · {item.slot}
                  </p>
                  <p className="mt-2 text-sm">{item.purpose}</p>
                </div>
                <div className="flex items-center gap-2">
                  <Pill tone={item.status === "confirmed" ? "good" : "brass"}>{item.status}</Pill>
                  {item.status === "requested" ? (
                    <Button onClick={() => confirmAppointment(item.id)}>Confirm</Button>
                  ) : null}
                </div>
              </div>
            </Panel>
          );
        })}
      </div>
    </div>
  );
}

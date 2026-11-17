"use client";

import { useSoko } from "@/lib/store";

export default function MemberEvents() {
  const { state, user } = useSoko();
  const stands = state.stands.filter((stand) => stand.memberId === user?.memberId);
  return (
    <div>
      <h1 className="font-display text-4xl">Events</h1>
      <ul className="mt-4 space-y-3">
        {stands.map((stand) => {
          const event = state.events.find((item) => item.id === stand.eventId);
          return <li key={stand.eventId}>{event?.name} · hall {stand.hall} · {stand.distanceBand}{stand.contacts3Days != null ? ` · ${stand.contacts3Days} contacts` : ""}</li>;
        })}
      </ul>
    </div>
  );
}

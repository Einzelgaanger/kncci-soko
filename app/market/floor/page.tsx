"use client";

import { useSoko } from "@/lib/store";

export default function FloorPage() {
  const { state } = useSoko();
  const upcoming = state.stands.filter((stand) => stand.eventId === "mombasa-2026");
  return (
    <div>
      <h1 className="font-display text-4xl">Mombasa floor</h1>
      <p className="mt-2 text-sm text-muted">Honey is one cluster in hall A.</p>
      <ul className="mt-4 space-y-2">
        {upcoming.map((stand) => (
          <li key={stand.memberId}>{stand.stand} · {state.members.find((member) => member.id === stand.memberId)?.name} · {stand.sector}</li>
        ))}
      </ul>
    </div>
  );
}

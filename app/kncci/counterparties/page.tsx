"use client";

import { useSoko } from "@/lib/store";

export default function CounterpartiesPage() {
  const { state } = useSoko();
  return (
    <div>
      <h1 className="font-display text-4xl">Counterparties</h1>
      <ul className="mt-4 space-y-4">
        {state.counterparties.map((party) => (
          <li key={party.id} className="border border-line p-3">
            <p className="font-bold">{party.name} · {party.org}</p>
            <p className="text-sm text-muted">{party.country} · {party.type}</p>
            <p className="mt-2 text-sm">{state.usageEvents.filter((event) => event.actorId?.includes(party.id) || state.users.find((user) => user.id === event.actorId)?.counterpartyId === party.id).length} recorded actions</p>
          </li>
        ))}
      </ul>
    </div>
  );
}

"use client";

import { canSeeMemberContact } from "@/lib/access";
import { useSoko } from "@/lib/store";

export default function MarketIntroductions() {
  const { state, user } = useSoko();
  const mine = state.introRequests.filter((item) => item.counterpartyId === user?.counterpartyId);
  return (
    <div>
      <h1 className="font-display text-4xl">Introductions</h1>
      <ul className="mt-4 space-y-4">
        {mine.length === 0 ? <li className="text-sm text-muted">Ask from the assistant. KNCCI sends the request on.</li> : null}
        {mine.map((intro) => (
          <li key={intro.id} className="border border-line p-4">
            <p className="text-sm text-muted">{intro.status}</p>
            <p>{intro.message}</p>
            <ul className="mt-2 text-sm">
              {intro.memberIds.map((id) => {
                const member = state.members.find((item) => item.id === id);
                return <li key={id}>{member?.name}{canSeeMemberContact(intro) ? ` · ${member?.contact}` : ""}</li>;
              })}
            </ul>
            {canSeeMemberContact(intro) ? <p className="mt-2 text-sm">Continue directly. KNCCI keeps the status only.</p> : null}
          </li>
        ))}
      </ul>
    </div>
  );
}

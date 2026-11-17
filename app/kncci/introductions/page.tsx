"use client";

import { useState } from "react";
import { canAdvance, nextStatus } from "@/lib/access";
import { useSoko } from "@/lib/store";

export default function KncciIntroductions() {
  const { state, advanceIntro } = useSoko();
  const [note, setNote] = useState<string | null>(null);
  return (
    <div>
      <h1 className="font-display text-4xl">Introductions</h1>
      {note ? <p className="mt-3 text-sm text-clay">{note}</p> : null}
      <ul className="mt-4 space-y-4">
        {state.introRequests.length === 0 ? <li className="text-sm text-muted">None waiting.</li> : null}
        {state.introRequests.map((intro) => {
          const party = state.counterparties.find((item) => item.id === intro.counterpartyId);
          const upcoming = nextStatus(intro.status);
          const members = state.members.filter((member) => intro.memberIds.includes(member.id));
          const accepted = members.every((member) => intro.memberAccepted?.[member.id]);
          return (
            <li key={intro.id} className="border border-line p-4">
              <p className="font-bold">{party?.name} → {members.map((member) => member.name).join(", ")}</p>
              <p className="text-sm text-muted">{intro.status} · {intro.message}</p>
              {intro.memberIds.includes("savanna-gold") ? <p className="mt-2 text-sm">Amina’s certificate span A4 is the hearing beside this demand.</p> : null}
              <p className="mt-2 text-sm">Accepted: {accepted ? "yes" : "not yet"}</p>
              {upcoming && (upcoming !== "introduced" || accepted) ? (
                <button
                  className="mt-3 bg-acacia px-3 py-1 text-sm text-white"
                  onClick={() => {
                    const blocked = advanceIntro(intro.id);
                    setNote(blocked);
                  }}
                >
                  Mark {upcoming.replaceAll("_", " ")}
                </button>
              ) : null}
              {members.some((member) => !canAdvance(member, "awaiting_member")) ? <p className="mt-2 text-sm">A mentoring-route business cannot be moved to awaiting member.</p> : null}
            </li>
          );
        })}
      </ul>
    </div>
  );
}

"use client";

import { partyLabel } from "@/lib/access";
import { scoreBusiness } from "@/lib/match";
import { useSoko } from "@/lib/store";

export default function DemandPage() {
  const { state, user } = useSoko();
  const member = state.members.find((item) => item.id === user?.memberId);
  const visible = state.requirements.filter((requirement) => requirement.showAnonymised && requirement.productFamily === member?.sector);
  return (
    <div>
      <h1 className="font-display text-4xl">Demand you can see</h1>
      <ul className="mt-4 space-y-4">
        {visible.map((requirement) => {
          const party = state.counterparties.find((item) => item.id === requirement.counterpartyId);
          const fit = member ? scoreBusiness(member, requirement) : null;
          return (
            <li key={requirement.id} className="border border-line p-4">
              <p className="font-bold">{party ? partyLabel(party) : "A buyer"}</p>
              <p className="mt-1">{requirement.text}</p>
              {fit ? <p className="mt-2 text-sm text-muted">Fit {fit.score}. {fit.reasons.join(" ")}</p> : null}
            </li>
          );
        })}
        {visible.length === 0 ? <li className="text-sm text-muted">No anonymised requirement in your sector yet.</li> : null}
      </ul>
    </div>
  );
}

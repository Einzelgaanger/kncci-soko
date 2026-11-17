"use client";

import { partyLabel } from "@/lib/access";
import { useSoko } from "@/lib/store";

export default function RequirementsPage() {
  const { state, user } = useSoko();
  const mine = state.requirements.filter((item) => item.counterpartyId === user?.counterpartyId);
  return (
    <div>
      <h1 className="font-display text-4xl">Requirements</h1>
      <ul className="mt-4 space-y-3">
        {mine.map((requirement) => <li key={requirement.id}><span className="font-bold">{requirement.text}</span><span className="block text-sm text-muted">{requirement.monthlyVolume} {requirement.unit} · {requirement.certificates.join(", ")}</span></li>)}
      </ul>
      <p className="mt-4 text-sm text-muted">Members see this as {user ? partyLabel(state.counterparties.find((item) => item.id === user.counterpartyId)!) : "an anonymised requirement"} until KNCCI introduces you.</p>
    </div>
  );
}

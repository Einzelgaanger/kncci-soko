"use client";

import { useSoko } from "@/lib/store";

export default function MentorshipPage() {
  const { state, user, requestIntro } = useSoko();
  const seekers = state.members.filter((member) => member.mentorshipSought);
  return (
    <div>
      <h1 className="font-display text-4xl">Mentorship</h1>
      <ul className="mt-4 space-y-3">
        {seekers.map((member) => (
          <li key={member.id} className="border border-line p-3">
            <p className="font-bold">{member.name}</p>
            <p className="text-sm text-muted">{member.sector}. The export file is the blocker.</p>
            {user?.counterpartyId ? <button className="mt-2 text-sm text-lake underline" onClick={() => requestIntro({ counterpartyId: user.counterpartyId!, memberIds: [member.id], purpose: "mentor", message: "Offer mentorship on export documents." })}>Offer mentorship through KNCCI</button> : null}
          </li>
        ))}
      </ul>
    </div>
  );
}

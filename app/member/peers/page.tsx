"use client";

import { countyOf } from "@/lib/hearing";
import { useSoko } from "@/lib/store";

export default function PeersPage() {
  const { state, user } = useSoko();
  const member = state.members.find((item) => item.id === user?.memberId);
  const county = member ? countyOf(member.placeId, state.gazetteer) : "";
  const peers = state.members.filter((item) => item.id !== member?.id && (item.sector === member?.sector || countyOf(item.placeId, state.gazetteer) === county));
  return (
    <div>
      <h1 className="font-display text-4xl">Peers</h1>
      <ul className="mt-4 space-y-2">
        {peers.map((peer) => (
          <li key={peer.id} className="border-b border-line py-2">
            <span className="font-bold">{peer.name}</span>
            <span className="block text-sm text-muted">{peer.sector}{peer.aggregationOpen ? " · open to aggregate" : ""}{peer.mentorshipSought ? " · seeking a mentor" : ""}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

"use client";

import { useSoko } from "@/lib/store";

export default function VerificationPage() {
  const { state, confirmIdentity } = useSoko();
  const honey = state.members.filter((member) => member.published && member.sector === "honey").length;
  return (
    <div>
      <h1 className="font-display text-4xl">Verification</h1>
      <p className="mt-2 text-sm">Published honey businesses: {honey}</p>
      <ul className="mt-4 space-y-3">
        {state.disagreements.map((row) => (
          <li key={row.id} className="border border-line p-3">
            <p>{state.members.find((member) => member.id === row.memberId)?.name}</p>
            <p className="text-sm">Profile {row.profileValue}. Speech {row.speechValue}. {row.status}.</p>
            {row.status === "open" ? <button className="mt-2 bg-acacia px-3 py-1 text-sm text-white" onClick={() => confirmIdentity(row.memberId, "bees")}>Confirm the speech</button> : null}
          </li>
        ))}
      </ul>
    </div>
  );
}

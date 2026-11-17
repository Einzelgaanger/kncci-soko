"use client";

import { canSeeCounterparty, partyLabel } from "@/lib/access";
import { Steps } from "@/components/civic";
import { useSoko } from "@/lib/store";

const FLOW = ["Requested", "Reviewing", "Awaiting member", "Introduced"];

function stepFor(status: string) {
  if (status === "requested") return 0;
  if (status === "reviewing") return 1;
  if (status === "awaiting_member") return 2;
  if (status === "introduced" || status === "continuing" || status === "closed") return 3;
  return 0;
}

export default function MemberIntroductions() {
  const { state, user, acceptIntro } = useSoko();
  const mine = state.introRequests.filter((item) => item.memberIds.includes(user?.memberId ?? ""));
  return (
    <div>
      <h1 className="font-display text-4xl">Introductions</h1>
      <ul className="mt-4 space-y-4">
        {mine.length === 0 ? <li className="text-sm text-muted">None yet.</li> : null}
        {mine.map((intro) => {
          const party = state.counterparties.find((item) => item.id === intro.counterpartyId);
          const open = canSeeCounterparty(intro);
          const accepted = user?.memberId ? intro.memberAccepted?.[user.memberId] : false;
          return (
            <li key={intro.id} className="border-t border-line py-4">
              <p className="font-bold">{open && party ? `${party.name}, ${party.org}` : party ? partyLabel(party) : "A counterparty"}</p>
              <Steps steps={FLOW} current={stepFor(intro.status)} />
              <p className="text-sm text-muted">{intro.status.replaceAll("_", " ")} · {intro.message}</p>
              {intro.status === "awaiting_member" && !accepted ? (
                <button className="mt-3 bg-acacia px-3 py-1 text-sm text-white" onClick={() => acceptIntro(intro.id)}>Accept the introduction</button>
              ) : null}
              {open ? <p className="mt-2 text-sm">Continue directly. KNCCI keeps the status only.</p> : null}
            </li>
          );
        })}
      </ul>
    </div>
  );
}

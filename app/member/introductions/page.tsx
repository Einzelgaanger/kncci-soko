"use client";

import { useState } from "react";
import { contactOpen, partyLabel } from "@/lib/access";
import { Steps } from "@/components/civic";
import { EmptyShell, NextActor, PageHeader, PortalSection, StatCard } from "@/components/portal";
import { StatusChip } from "@/components/chrome";
import { useSoko } from "@/lib/store";
import type { IntroRequest } from "@/lib/types";

const FLOW = ["Requested", "Reviewing", "Awaiting member", "Introduced"];

function stepFor(status: string) {
  if (status === "requested") return 0;
  if (status === "reviewing") return 1;
  if (status === "awaiting_member") return 2;
  if (status === "introduced" || status === "continuing" || status === "closed") return 3;
  return 0;
}

export default function MemberIntroductions() {
  const { state, user, acceptIntro, declineIntro, reportOutcome } = useSoko();
  const [reason, setReason] = useState<NonNullable<IntroRequest["memberDeclined"]>[string]["reason"]>("timing");
  const mine = state.introRequests.filter((item) => item.memberIds.includes(user?.memberId ?? ""));
  const waiting = mine.filter((item) => item.status === "awaiting_member" && user?.memberId && !item.memberAccepted?.[user.memberId] && !item.memberDeclined?.[user.memberId]);
  return (
    <>
      <PageHeader title="Introductions" subtitle="The Chamber holds the request until you accept. The other party’s name opens only after the introduction is made." />
      <div className="portal-metrics">
        <StatCard label="Linked to you" value={mine.length} />
        <StatCard label="Waiting on you" value={waiting.length} tone="gold" />
        <StatCard label="Name open" value={mine.filter((item) => user?.memberId && contactOpen(item, user.memberId)).length} />
        <StatCard label="Closed" value={mine.filter((item) => item.status === "closed").length} />
      </div>
      <PortalSection title="Requests" desc="Accepting does not start a negotiation on this site.">
        {mine.length === 0 ? (
          <EmptyShell
            structure={<Steps steps={FLOW} current={0} />}
            next={<>Keep the public file current on <NextActor href="/member/offerings">Offerings</NextActor>.</>}
            context={`${state.introRequests.length} ${state.introRequests.length === 1 ? "request" : "requests"} on the Chamber floor`}
          />
        ) : null}
        {mine.map((intro) => {
          const party = state.counterparties.find((item) => item.id === intro.counterpartyId);
          const peer = intro.counterpartyId === "chamber" ? state.members.find((member) => intro.memberIds.includes(member.id) && member.id !== user?.memberId) : null;
          const peerOpen = !!peer && intro.memberIds.every((id) => contactOpen(intro, id));
          const open = user?.memberId ? contactOpen(intro, user.memberId) : false;
          const accepted = user?.memberId ? intro.memberAccepted?.[user.memberId] : false;
          const declined = user?.memberId ? intro.memberDeclined?.[user.memberId] : undefined;
          const requirement = state.requirements.find((item) => item.id === intro.requirementId);
          const shown = intro.status === "requested" || intro.status === "reviewing" ? "The Chamber is still reviewing this request." : (intro.messageToMember || "The Chamber has not written a message yet.");
          return (
            <article key={intro.id} className="intro-card">
              <div className="intro-card__head">
                <div>
                  <h3>{peer ? (peerOpen ? peer.name : "Another Chamber member") : open && party ? `${party.name}, ${party.org}` : party ? partyLabel(party, requirement?.productFamily) : "A counterparty"}</h3>
                  <p className="meta">
                    <span className="capitalize">{intro.purpose.replaceAll("_", " ")}</span> request
                    {requirement ? ` · ${requirement.monthlyVolume.toLocaleString("en-GB")} ${requirement.unit} ${requirement.productFamily} a month` : ""}
                  </p>
                </div>
                <StatusChip status={intro.status} />
              </div>
              <Steps steps={FLOW} current={stepFor(intro.status)} />
              <p className="intro-card__message">{shown}</p>
              <p className="intro-card__note">{declined ? "You declined." : accepted ? "You have accepted. The Chamber completes the introduction." : intro.status === "awaiting_member" ? "The Chamber is waiting for your answer." : "Nothing to do yet. The Chamber asks you once it has reviewed."} {open && party?.contact ? ` Contact: ${party.contact}` : " Their contact stays closed until the introduction is made."}</p>
              {intro.status === "awaiting_member" && !accepted && !declined ? (
                <div className="intro-card__actions">
                  <button className="btn-pill btn-pill--sm" onClick={() => acceptIntro(intro.id)}>Accept the introduction</button>
                  <select className="find" value={reason} onChange={(event) => setReason(event.target.value as typeof reason)} aria-label="Reason for declining">
                    <option value="timing">Timing</option>
                    <option value="capacity">Capacity</option>
                    <option value="terms">Terms</option>
                    <option value="not_my_product">Not my product</option>
                    <option value="other">Other</option>
                  </select>
                  <button className="btn-pill btn-pill--ghost btn-pill--sm" onClick={() => declineIntro(intro.id, reason)}>Decline</button>
                </div>
              ) : null}
              {open ? (
                <div className="intro-card__actions">
                  <button className="btn-pill btn-pill--ghost btn-pill--sm" type="button" onClick={() => reportOutcome(intro.id, "talking")}>Still talking</button>
                  <button className="btn-pill btn-pill--ghost btn-pill--sm" type="button" onClick={() => reportOutcome(intro.id, "trade_started")}>Trade started</button>
                  <button className="btn-pill btn-pill--ghost btn-pill--sm" type="button" onClick={() => reportOutcome(intro.id, "not_going_ahead")}>Not going ahead</button>
                </div>
              ) : null}
            </article>
          );
        })}
      </PortalSection>
    </>
  );
}

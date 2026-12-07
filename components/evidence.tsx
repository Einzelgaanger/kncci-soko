"use client";

import { partyNameFor, viewerOf } from "@/lib/access";
import { requirementBlockers } from "@/lib/checks";
import { countyOf } from "@/lib/hearing";
import { scoreBusiness } from "@/lib/match";
import { placeReadings } from "@/lib/atlas";
import { useSoko } from "@/lib/store";
import { RuleCard, ScoreParts } from "./portal";

export function MemberEvidence({ memberId, requirementId }: { memberId: string; requirementId?: string }) {
  const { state, user } = useSoko();
  const member = state.members.find((item) => item.id === memberId);
  const requirement = state.requirements.find((item) => item.id === requirementId) ?? state.requirements.find((item) => item.status === "active");
  if (!member) return null;
  const countyId = countyOf(member.placeId, state.gazetteer);
  const countyName = state.gazetteer.find((place) => place.id === countyId)?.name ?? countyId;
  const outside = user?.role === "kncci_county" && user.county !== countyId;
  const scored = requirement ? scoreBusiness(member, requirement) : null;
  const named = requirement
    ? member.documents.filter((document) => requirement.certificates.some((name) => name.toLowerCase() === document.type.toLowerCase()))
    : member.documents.filter((document) => document.status === "verified");
  const words = outside ? [] : state.sections.filter((section) => section.speakerId === member.id && (section.type === "complaint" || section.type === "ask"));
  const reading = placeReadings(state.sections, state.gazetteer).find((row) => row.countyId === countyId);
  return (
    <article className="evidence">
      <p className="font-bold">{member.name}</p>
      <p className="meta">{countyName} · {member.sector}{requirement ? ` · ${requirement.productFamily}` : ""}</p>
      {scored ? <ScoreParts parts={scored.parts} score={scored.score} /> : null}
      <ul className="mt-2 text-sm">
        {named.map((document) => (
          <li key={document.type}>{document.type}: {document.status}{document.expiry ? ` · ${document.expiry}` : ""}</li>
        ))}
        {named.length === 0 ? <li>No named certificate is on this file.</li> : null}
      </ul>
      {words[0] ? <p className="mt-2 text-sm">{words[0].quoteEn}</p> : null}
      {outside ? <p className="mt-2 text-sm">Speech is held by the {countyName} chapter.</p> : null}
      {reading ? <p className="mt-2 text-sm">{reading.issue} in {reading.countyName}: {reading.label}. {reading.placeProblem ? "The place test holds." : "Not a place problem on this evidence."}</p> : null}
    </article>
  );
}

export function Blockers({ requirementId }: { requirementId: string }) {
  const { state, user } = useSoko();
  const requirement = state.requirements.find((item) => item.id === requirementId);
  if (!requirement) return null;
  const party = state.counterparties.find((item) => item.id === requirement.counterpartyId);
  const blockers = requirementBlockers(state, requirement);
  const viewer = viewerOf(user);
  return (
    <div className="text-sm">
      <p className="font-bold">{party ? partyNameFor(viewer, party, state) : requirement.productFamily}</p>
      {blockers.missingCertificates.length ? <p>Held by nobody: {blockers.missingCertificates.join(", ")}.</p> : <p>Every named certificate is held by someone.</p>}
      {blockers.gated.map((row) => <p key={row.memberId}>{row.name}: {row.reason}</p>)}
      {blockers.coldChain.map((row) => <p key={row.countyId}>{row.countyName} refrigeration is a place problem on this cold-chain ask.</p>)}
      {blockers.placeProblems.filter((row) => row.issue !== "refrigeration").map((row) => <p key={`${row.countyId}-${row.issue}`}>{row.issue} in {row.countyName} sits where this supply is ranked.</p>)}
    </div>
  );
}

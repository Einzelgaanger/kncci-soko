"use client";

import Link from "next/link";
import { StatusChip } from "@/components/chrome";
import { useState } from "react";
import { partyLabel } from "@/lib/access";
import { EmptyShell, NextActor, PageHeader, PortalSection, ScoreParts, StatCard } from "@/components/portal";
import { volumeChecks } from "@/lib/checks";
import { countyOf } from "@/lib/hearing";
import { familyMatches, readyForAsk, scoreBusiness } from "@/lib/match";
import { marketName } from "@/lib/read";
import { useSoko } from "@/lib/store";

export default function MemberHome() {
  const { state, user, acceptIntro, declineIntro } = useSoko();
  const [reason, setReason] = useState<"timing" | "capacity" | "terms" | "not_my_product" | "other">("timing");
  const member = state.members.find((item) => item.id === user?.memberId);
  const intros = state.introRequests.filter((item) => item.memberIds.includes(member?.id ?? ""));
  const waiting = intros.filter((item) => item.status === "awaiting_member");
  const openDisagreement = state.disagreements.find((item) => item.memberId === member?.id && item.status === "open");
  const place = state.gazetteer.find((item) => item.id === member?.placeId);
  const countyId = member ? countyOf(member.placeId, state.gazetteer) : "";
  const county = state.gazetteer.find((item) => item.id === countyId);
  const verified = member?.documents.filter((document) => document.status === "verified").length ?? 0;
  const volume = member?.products.reduce((sum, product) => sum + (product.monthlyVolume ?? 0), 0) ?? 0;
  const peers = state.members.filter((item) => item.published && item.id !== member?.id && countyOf(item.placeId, state.gazetteer) === countyId);
  const sector = member?.sector.toLowerCase() ?? "";
  const demand = state.requirements.filter((item) => item.status === "active" && item.showAnonymised && member && familyMatches(member, item.productFamily));
  const said = member ? volumeChecks(member, state.sections) : [];
  const toAnswer = intros.filter((item) => item.status === "awaiting_member" && member && !item.memberAccepted?.[member.id] && !item.memberDeclined?.[member.id]);
  const sameSector = state.members.filter((item) => item.published && item.sector === member?.sector);
  const sectorVolume = sameSector.reduce((sum, item) => sum + item.products.reduce((inner, product) => inner + (product.monthlyVolume ?? 0), 0), 0);

  return (
    <>
      <PageHeader title={member?.name ?? "Your business"} subtitle={`${member?.name ?? "This member"} publishes from ${place?.name ?? "Kenya"}${county ? `, ${county.name}` : ""}. Buyers read the file. Private contact opens only after the Chamber makes an introduction.`} />
      {toAnswer.map((intro) => {
        const party = state.counterparties.find((item) => item.id === intro.counterpartyId);
        const requirement = state.requirements.find((item) => item.id === intro.requirementId);
        return (
          <div key={intro.id} className="portal-callout">
            <strong>Waiting on you. </strong>
            <span>{party ? partyLabel(party, requirement?.productFamily) : "The Chamber"} · {intro.purpose.replaceAll("_", " ")} request{requirement ? ` · ${requirement.monthlyVolume.toLocaleString("en-GB")} ${requirement.unit}` : ""}</span>
            <p>{intro.messageToMember || "The Chamber has not written a message yet."}</p>
            <p className="text-sm">If you accept and the Chamber completes the introduction, they will see your phone and email, and you will see theirs.</p>
            <div className="mt-2 flex flex-wrap gap-2">
              <button className="btn-pill btn-pill--sm" onClick={() => acceptIntro(intro.id)}>Accept</button>
              <select className="find" value={reason} onChange={(event) => setReason(event.target.value as typeof reason)} aria-label="Reason for declining">
                <option value="timing">Timing</option>
                <option value="capacity">Capacity</option>
                <option value="terms">Terms</option>
                <option value="not_my_product">Not my product</option>
                <option value="other">Other</option>
              </select>
              <button className="btn-pill btn-pill--ghost btn-pill--sm" onClick={() => declineIntro(intro.id, reason)}>Decline</button>
            </div>
          </div>
        );
      })}
      {said.map((row) => (
        <Link key={row.section.id} href="/member/offerings" className="portal-callout">
          <strong>Your note and your file disagree on volume. </strong>
          <span>You said about {row.said.toLocaleString("en-GB")} kg. The file says {row.filed.toLocaleString("en-GB")} kg.</span>
        </Link>
      ))}
      <div className="portal-metrics">
        <StatCard label="Monthly volume" value={volume ? volume.toLocaleString("en-GB") : "—"} context={sectorVolume ? `${Math.round((volume / sectorVolume) * 100)}% of published ${member?.sector} volume` : volume ? "kg on the public file" : "Not stated"} href="/member/offerings" />
        <StatCard label="Introductions waiting" value={waiting.length} context={intros.length ? `${intros.length} linked to you` : "None yet"} href="/member/introductions" />
        <StatCard label="Documents verified" value={`${verified}/${member?.documents.length ?? 0}`} context="Needed for export introductions" tone="forest" href="/member/profile?tab=licences" />
        <StatCard label="Peers in county" value={peers.length} context={county?.name ? `Published in ${county.name}` : "In your county"} tone="gold" href="/member/peers" />
      </div>
      {openDisagreement ? (
        <Link href="/member/voice?tab=sections" className="portal-callout">
          <strong>Your note and your form disagree.</strong>
          <span> The form says {openDisagreement.profileValue}. The recording says {openDisagreement.speechValue}. Answer on the voice page.</span>
        </Link>
      ) : null}
      <div className="desk-split">
        <PortalSection title="Your file against the sector" desc="Published volume in the same sector, with your share of it.">
          <div className="supply-row">
            <span className="capitalize">{member?.sector}</span>
            <span className="pipe-track" aria-hidden><span className="pipe-fill" style={{ width: `${sectorVolume ? Math.round((volume / sectorVolume) * 100) : 0}%` }} /></span>
            <strong>{sectorVolume ? `${Math.round((volume / sectorVolume) * 100)}%` : "—"}</strong>
          </div>
          <div className="desk-row">
            <span>Published in this sector</span>
            <strong>
              {sameSector.length} {sameSector.length === 1 ? "business" : "businesses"} · {sectorVolume.toLocaleString("en-GB")} kg
            </strong>
          </div>
          <div className="desk-row">
            <span>Markets named on the file</span>
            <strong>{member?.targetMarkets.map(marketName).join(", ") || "None yet"}</strong>
          </div>
          {(member?.documents ?? []).map((document) => (
            <div key={document.type} className="desk-row">
              <span>{document.type}</span>
              <StatusChip status={document.status} />
            </div>
          ))}
        </PortalSection>
        <div style={{ display: "grid", gap: "0.75rem" }}>
          <PortalSection title="Demand you can see" desc="The buyer’s name stays with the Chamber. You see the ask.">
            {demand.length === 0 ? (
              <EmptyShell
                structure={<div className="desk-row"><span>Ask volume</span><strong>—</strong></div>}
                next={<>Publish a stronger offer on <NextActor href="/member/offerings">Offerings</NextActor>.</>}
                context={`${state.requirements.filter((item) => item.status === "active").length} active asks nationally`}
              />
            ) : demand.map((item) => {
              const fit = member ? scoreBusiness(member, item) : null;
              const ready = member ? readyForAsk(member, item) : null;
              return (
                <div key={item.id} className="desk-row">
                  <span>
                    <strong>{item.monthlyVolume.toLocaleString("en-GB")} {item.unit}</strong>
                    <span className="stat-detail">{item.certificates.join(", ") || "No certificate named"} · {marketName(item.market)}</span>
                    {fit ? <ScoreParts parts={fit.parts} score={fit.score} /> : null}
                    {ready ? <span className="stat-detail">{ready.ready ? "Ready for this ask." : `Not ready yet: ${ready.rules.filter((rule) => !rule.met).map((rule) => rule.label).join(", ")}.`}</span> : null}
                  </span>
                </div>
              );
            })}
          </PortalSection>
          <PortalSection title="Introductions" desc="The Chamber holds the request until you accept.">
            {intros.length === 0 ? (
              <EmptyShell
                structure={<ol className="text-sm text-muted"><li>Requested</li><li>Reviewing</li><li>Awaiting member</li><li>Introduced</li></ol>}
                next={<>See how buyers read your file on <NextActor href="/member/preview">Preview</NextActor>.</>}
                context={`${state.introRequests.filter((item) => item.status === "introduced" || item.status === "continuing").length} introductions open nationally`}
              />
            ) : intros.map((item) => (
              <Link key={item.id} href="/member/introductions" className="desk-row">
                <span className="first-letter:uppercase">{item.purpose.replaceAll("_", " ")} request</span>
                <StatusChip status={item.status} />
              </Link>
            ))}
          </PortalSection>
        </div>
      </div>
    </>
  );
}

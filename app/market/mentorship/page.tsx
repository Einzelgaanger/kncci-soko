"use client";

import { StatusChip } from "@/components/chrome";
import { EmptyShell, NextActor, PageHeader, PortalSection, StatCard } from "@/components/portal";
import { readinessStage } from "@/lib/match";
import { monthlyKg, placePath } from "@/lib/read";
import { useSoko } from "@/lib/store";

export default function MentorshipPage() {
  const { state, user, requestIntro } = useSoko();
  const partner = state.counterparties.find((item) => item.id === user?.counterpartyId);
  if (partner && partner.type !== "partner") return <p className="pad-note">Mentorship is the partner desk. A buyer asks for an introduction. An investor asks about a raise.</p>;
  const seekers = state.members.filter((member) => member.mentorshipSought);
  return (
    <>
      <PageHeader title="Mentorship" subtitle={partner?.expertise ? `${partner.org} offers help with ${partner.expertise.map((tag) => tag.replaceAll("_", " ")).join(", ")}. ${partner.hoursPerMonth ?? 0} hours a month are on the file. The offer still goes through the Chamber.` : "Mentorship is requested through the Chamber. It is not an export introduction."} />
      <div className="portal-metrics">
        <StatCard label="Seeking a mentor" value={seekers.length} tone="gold" />
        <StatCard label="Mentoring route" value={state.members.filter((member) => member.kncciFlag === "mentoring_route").length} detail="Export introduction is closed" />
        <StatCard label="At stage 0" value={seekers.filter((member) => readinessStage(member) === 0).length} tone="red" />
        <StatCard label="Hours offered" value={partner?.hoursPerMonth ?? 0} detail="From this desk's file" />
        <StatCard label="Hours committed" value={state.introRequests.filter((item) => item.counterpartyId === user?.counterpartyId && item.purpose === "mentor" && item.status !== "closed").reduce((sum, item) => sum + (item.commitmentHours ?? 0), 0)} detail="Open mentor requests" />
      </div>
      <PortalSection title="Who asked" desc="The blocker is the document that is not verified. Volume is shown so a small file is not mistaken for a weak one.">
        {seekers.length === 0 ? (
          <EmptyShell
            structure={<div className="desk-row"><span>Hours offered</span><strong>{partner?.hoursPerMonth ?? 0}</strong></div>}
            next={<>Browse published files on <NextActor href="/market/discover">Discover</NextActor>.</>}
            context={`${state.members.filter((member) => member.kncciFlag === "mentoring_route").length} on a mentoring route`}
          />
        ) : null}
        {seekers.map((member) => {
          const openDocs = member.documents.filter((document) => document.status !== "verified");
          return (
            <article key={member.id} className="intro-card">
              <div className="intro-card__head">
                <div>
                  <h3>{member.name}</h3>
                  <p className="meta">
                    <span className="capitalize">{member.sector}</span> · {placePath(member.placeId, state.gazetteer)}{monthlyKg(member) ? ` · ${monthlyKg(member).toLocaleString("en-GB")} kg a month` : ""}
                  </p>
                </div>
                <div className="flex flex-wrap gap-1.5">
                  <span className="chip text-xs">Stage {readinessStage(member)}</span>
                  {member.kncciFlag === "mentoring_route" ? <span className="chip chip-clay text-xs">Mentoring route</span> : null}
                </div>
              </div>
              {openDocs.length ? (
                <div className="mt-3 flex flex-wrap items-center gap-2 text-sm">
                  <span className="font-semibold">Not verified yet:</span>
                  {openDocs.map((document) => (
                    <span key={document.type} className="inline-flex items-center gap-1.5">{document.type} <StatusChip status={document.status} /></span>
                  ))}
                </div>
              ) : <p className="intro-card__message">Every document on the file is verified.</p>}
              {user?.counterpartyId ? (
                <form className="intro-card__actions" onSubmit={(event) => { event.preventDefault(); const hours = Number(new FormData(event.currentTarget).get("hours") ?? 2); requestIntro({ counterpartyId: user.counterpartyId!, memberIds: [member.id], purpose: "mentor", commitmentHours: hours, message: `Offer ${hours} hours a month on ${openDocs.map((document) => document.type).join(", ") || "the export file"}.` }); }}>
                  <label className="flex items-center gap-2 text-sm font-semibold">Hours a month <input name="hours" type="number" min={1} max={partner?.hoursPerMonth ?? 6} defaultValue={2} className="find w-20" /></label>
                  <button className="btn-pill btn-pill--sm" type="submit">Offer mentorship through the Chamber</button>
                </form>
              ) : null}
            </article>
          );
        })}
      </PortalSection>
    </>
  );
}

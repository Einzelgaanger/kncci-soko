"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { MemberEvidence } from "@/components/evidence";
import { AgingBars } from "@/components/viz/aging-bars";
import {
  EmptyShell,
  Funnel,
  NextActor,
  PageHeader,
  PortalSection,
  StatCard,
  WaitingOn,
} from "@/components/portal";
import { advanceGate, gateSentence, nextStatus, waitingOn } from "@/lib/access";
import { useIntrosPage } from "@/lib/floor/hooks";
import { countyOf } from "@/lib/hearing";
import { INTRO_TARGET_DAYS, pipelineStats, introSource } from "@/lib/intro";
import { useSoko } from "@/lib/store";
import type { IntroStatus } from "@/lib/types";

const PIPE: IntroStatus[] = ["requested", "reviewing", "awaiting_member", "introduced", "continuing", "closed", "held"];
const QUEUES = [
  { id: "", label: "All" },
  { id: "chamber", label: "Waiting on Chamber" },
  { id: "members", label: "Waiting on members" },
  { id: "held", label: "Held" },
  { id: "overdue", label: "Active pipeline" },
] as const;

export default function KncciIntroductions() {
  const { state, user, advanceIntro, holdIntro, resumeIntro, noteIntro, setMessageToMember, closeIntro } = useSoko();
  const [queue, setQueue] = useState<(typeof QUEUES)[number]["id"]>("");
  const [note, setNote] = useState<string | null>(null);
  const [drafts, setDrafts] = useState<Record<string, string>>({});

  const inCounty = (intro: (typeof state.introRequests)[number]) =>
    user?.role !== "kncci_county" ||
    intro.memberIds.some((id) => {
      const member = state.members.find((item) => item.id === id);
      return !!member && countyOf(member.placeId, state.gazetteer) === user.county;
    });

  const countyVisible = state.introRequests.filter(inCounty);
  const heldElsewhere = state.introRequests.length - countyVisible.length;
  const stats = useMemo(() => pipelineStats(countyVisible), [countyVisible]);
  const paged = useIntrosPage({ queue: queue || undefined, page: 1, pageSize: 200 });
  const visible = paged.rows.filter(inCounty);

  const activeReqs = state.requirements.filter((item) => item.status === "active").length;
  const funnelSegments = PIPE.map((status) => ({
    id: status,
    label: status.replaceAll("_", " "),
    count: stats.byStatus[status].count,
    medianDays: stats.byStatus[status].medianDays,
    overdue: stats.byStatus[status].overdue,
  }));

  return (
    <>
      <PageHeader title="Introductions" subtitle="A name opens only after both sides accept. The chamber moves the status. The commercial talk stays off this site." />
      <div className="portal-metrics">
        <StatCard
          label="Waiting on Chamber"
          value={stats.waitingOn.chamber}
          context={`oldest target ${INTRO_TARGET_DAYS.requested}d in requested`}
          tone="gold"
        />
        <StatCard label="Waiting on members" value={stats.waitingOn.members} context={`${stats.waitingOn.requester} with both sides named`} />
        <StatCard label="Held" value={stats.byStatus.held.count} context={`${countyVisible.length} in your scope`} tone="gold" />
        <StatCard label="Closed" value={stats.byStatus.closed.count} context={`${stats.outcomes.deal_started ?? 0} marked deal started`} />
      </div>
      <PortalSection title="Pipeline" desc="Median days sit on each segment. Gold marks overdue against the target for that status.">
        <Funnel segments={funnelSegments} />
        <div className="mt-4 grid gap-3 lg:grid-cols-3">
          {(["requested", "reviewing", "awaiting_member"] as const).map((status) => (
            <AgingBars key={status} label={status.replaceAll("_", " ")} status={status} intros={countyVisible} />
          ))}
        </div>
        <p className="mt-3 text-sm text-muted">
          Source: assistant {stats.bySource.assistant}, investment {stats.bySource.investment}, mentorship {stats.bySource.mentorship}, voice ask{" "}
          {stats.bySource.voice_ask}, chamber {stats.bySource.chamber}.
        </p>
      </PortalSection>
      <PortalSection title="Queue" desc="Advancing to introduced stays hidden until every named member has accepted. A mentoring-route business cannot be moved to awaiting member.">
        <div className="flex flex-wrap gap-2">
          {QUEUES.map((item) => (
            <button
              key={item.id || "all"}
              type="button"
              className={queue === item.id ? "btn-pill btn-pill--sm" : "btn-pill btn-pill--ghost btn-pill--sm"}
              onClick={() => setQueue(item.id)}
            >
              {item.label}
            </button>
          ))}
        </div>
        {heldElsewhere ? (
          <p className="pad-note">
            {heldElsewhere} {heldElsewhere === 1 ? "introduction is" : "introductions are"} held by the secretariat because they name another county.
          </p>
        ) : null}
        {visible.length === 0 ? (
          <EmptyShell
            structure={<Funnel segments={funnelSegments.map((s) => ({ ...s, count: 0 }))} />}
            next={
              <>
                Requests arrive from the buyer Assistant, investment openings, partner mentorship, and voice asks.{" "}
                <NextActor href="/kncci/counterparties">See active requirements</NextActor>.
              </>
            }
            context={`${activeReqs} active requirement${activeReqs === 1 ? "" : "s"} on the floor · voice asks routed: ${stats.bySource.voice_ask}`}
          />
        ) : null}
        {visible.map((intro) => {
          const party = state.counterparties.find((item) => item.id === intro.counterpartyId);
          const upcoming = nextStatus(intro.status);
          const members = state.members.filter((member) => intro.memberIds.includes(member.id));
          const accepted = members.every((member) => intro.memberAccepted?.[member.id]);
          const requirement = state.requirements.find((item) => item.id === intro.requirementId);
          const gate = advanceGate(intro, "awaiting_member", members);
          return (
            <article key={intro.id} className="evidence">
              <p className="meta">
                {intro.id} · {intro.status.replaceAll("_", " ")} · {intro.purpose} · {introSource(intro)}
              </p>
              <WaitingOn label={waitingOn(intro).label} mine={waitingOn(intro).owner === "chamber"} />
              <p>
                <strong>{party?.org ?? intro.counterpartyId}</strong> → {members.map((member) => member.name).join(", ")}
              </p>
              <p>{intro.message}</p>
              <label className="mt-2 block text-sm">
                Message the member will read
                <textarea
                  className="mt-1 w-full border border-line p-2"
                  rows={2}
                  value={drafts[intro.id] ?? intro.messageToMember ?? intro.message}
                  onChange={(event) => setDrafts((current) => ({ ...current, [intro.id]: event.target.value }))}
                />
              </label>
              <button className="btn-pill btn-pill--ghost btn-pill--sm" type="button" onClick={() => setMessageToMember(intro.id, drafts[intro.id] ?? intro.messageToMember ?? intro.message)}>
                Save the member message
              </button>
              <div className="prop-grid">
                <div className="prop">
                  <span>Accepted</span>
                  <strong>{members.map((member) => `${member.name}: ${intro.memberAccepted?.[member.id] ? "yes" : "no"}`).join(" · ") || "—"}</strong>
                </div>
                <div className="prop">
                  <span>Requirement</span>
                  <strong>{requirement ? `${requirement.monthlyVolume.toLocaleString("en-GB")} ${requirement.unit} ${requirement.productFamily}` : "Not linked"}</strong>
                </div>
              </div>
              {intro.history.length ? <p className="meta">{intro.history.map((step) => `${step.status} ${step.at} (${step.by})`).join(" → ")}</p> : null}
              {intro.kncciNotes.map((line) => (
                <p key={line}>{line}</p>
              ))}
              {members.map((member) => (
                <MemberEvidence key={member.id} memberId={member.id} requirementId={intro.requirementId} />
              ))}
              <p>
                <Link href="/kncci/hearing?tab=beside-demand">Open the hearing beside this demand</Link>.
              </p>
              {!gate.ok ? (
                <p>
                  {gateSentence(gate.reason)} {gate.memberIds.map((id) => members.find((member) => member.id === id)?.name ?? id).join(", ")}.
                </p>
              ) : null}
              {upcoming && (upcoming !== "introduced" || accepted) ? (
                <button className="btn-pill btn-pill--sm" style={{ marginTop: "0.55rem" }} onClick={() => setNote(advanceIntro(intro.id))}>
                  Mark {upcoming.replaceAll("_", " ")}
                </button>
              ) : null}
              {intro.status === "held" ? (
                <button className="btn-pill btn-pill--sm" style={{ marginTop: "0.55rem" }} onClick={() => resumeIntro(intro.id)}>
                  Resume
                </button>
              ) : null}
              {intro.status !== "held" && intro.status !== "closed" ? (
                <button
                  className="btn-pill btn-pill--ghost btn-pill--sm"
                  style={{ marginTop: "0.55rem", marginLeft: "0.4rem" }}
                  onClick={() => {
                    const text = window.prompt("Note for the hold") ?? "";
                    holdIntro(intro.id, text);
                  }}
                >
                  Hold
                </button>
              ) : null}
              <button
                className="btn-pill btn-pill--ghost btn-pill--sm"
                style={{ marginTop: "0.55rem", marginLeft: "0.4rem" }}
                onClick={() => {
                  const text = window.prompt("Note on this introduction") ?? "";
                  if (text) noteIntro(intro.id, text);
                }}
              >
                Add a note
              </button>
              {intro.status !== "closed" ? (
                <button
                  className="btn-pill btn-pill--ghost btn-pill--sm"
                  style={{ marginTop: "0.55rem", marginLeft: "0.4rem" }}
                  onClick={() => closeIntro(intro.id, window.prompt("Outcome: no deal, not ready, withdrawn, declined") || "closed")}
                >
                  Close
                </button>
              ) : null}
            </article>
          );
        })}
      </PortalSection>
      <PortalSection title="Enquiries" desc="Notes sent from the public contact form. They are not introductions until the Chamber makes them one.">
        {(state.enquiries ?? []).length === 0 ? <p className="pad-note">No enquiry has arrived.</p> : null}
        {(state.enquiries ?? []).map((enquiry) => (
          <article key={enquiry.id} className="evidence">
            <p className="meta">
              {enquiry.id} · {enquiry.status}
              {enquiry.businessId ? ` · ${enquiry.businessId}` : ""}
            </p>
            <p>
              <strong>{enquiry.name}</strong> · {enquiry.email}
            </p>
            <p>{enquiry.note}</p>
          </article>
        ))}
      </PortalSection>
      {note ? <p className="portal-callout">{note}</p> : null}
    </>
  );
}
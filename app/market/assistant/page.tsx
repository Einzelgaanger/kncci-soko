"use client";

import Link from "next/link";
import { Suspense, useEffect, useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import { Tabs } from "@/components/chrome";
import { NextActor, PageHeader, PortalSection, ScoreParts, StatCard } from "@/components/portal";
import { thesisFit } from "@/lib/invest";
import { coverage, familyMatches, monthlyVolume, rankFor } from "@/lib/match";
import { marketName } from "@/lib/read";
import { useSoko } from "@/lib/store";
import type { Requirement } from "@/lib/types";

function parseAsk(text: string, base: Requirement): Requirement {
  const lowered = text.toLowerCase();
  const volume = Number((lowered.match(/(\d[\d,]*)\s*(kg|tonne|tonnes)/) ?? [])[1]?.replaceAll(",", "") ?? base.monthlyVolume);
  const unitWord = lowered.includes("tonne") ? 1000 : 1;
  const certificates = ["Organic", "Fairtrade", "HACCP", "Halal", "KEBS"].filter((name) => lowered.includes(name.toLowerCase()));
  const productFamily = lowered.includes("honey") || lowered.includes("asali") ? "honey" : lowered.includes("fish") || lowered.includes("tilapia") || lowered.includes("perch") ? "fisheries" : base.productFamily;
  const market = lowered.includes("sweden") || lowered.includes("europe") ? "europe" : lowered.includes("gulf") || lowered.includes("dubai") ? "gulf" : base.market;
  return { ...base, text, productFamily, monthlyVolume: volume * unitWord, certificates: certificates.length ? certificates : base.certificates, market };
}

function purposeFor(type: string | undefined): "buy" | "invest" | "partner" {
  if (type === "investor") return "invest";
  if (type === "partner") return "partner";
  return "buy";
}

function Assistant() {
  const tab = useSearchParams().get("tab") ?? "ask";
  const { state, user, requestIntro, log, saveRequirement, toggleShortlist } = useSoko();
  const party = state.counterparties.find((item) => item.id === user?.counterpartyId);
  const mine = state.requirements.filter((item) => item.counterpartyId === user?.counterpartyId && item.status === "active");
  const [reqId, setReqId] = useState(mine[0]?.id ?? "");
  const base = mine.find((item) => item.id === reqId) ?? mine[0];
  const [text, setText] = useState(base?.text ?? "");
  const [sheet, setSheet] = useState(false);
  const [sent, setSent] = useState("");
  useEffect(() => {
    if (base) setText(base.text);
  }, [base]);
  const requirement = useMemo(() => (base ? parseAsk(text, base) : null), [text, base]);
  const ranked = useMemo(() => (requirement ? rankFor(state.members, requirement) : []), [state.members, requirement]);
  const cover = useMemo(() => (requirement ? coverage(state.members, requirement) : null), [state.members, requirement]);
  const picked = (user?.counterpartyId && requirement ? state.shortlists?.[user.counterpartyId]?.[requirement.id] : undefined) ?? [];

  function sameMembers(left: string[], right: string[]) {
    return left.length === right.length && left.every((id) => right.includes(id));
  }

  function send(mode: "one" | "all") {
    if (!user?.counterpartyId || !requirement || !picked.length) return;
    const ordered = [...picked].sort((a, b) => (ranked.find((row) => row.member.id === b)?.score ?? 0) - (ranked.find((row) => row.member.id === a)?.score ?? 0));
    const memberIds = mode === "one" ? [ordered[0]] : ordered;
    const duplicate = state.introRequests.some((intro) => intro.counterpartyId === user.counterpartyId && intro.requirementId === requirement.id && intro.status !== "closed" && intro.status !== "held" && sameMembers(intro.memberIds, memberIds));
    if (duplicate) {
      setSent("That request is already with the Chamber.");
      setSheet(false);
      return;
    }
    requestIntro({
      counterpartyId: user.counterpartyId,
      memberIds,
      requirementId: requirement.id,
      purpose: purposeFor(party?.type),
      message: text,
    });
    setSent("One request is with the Chamber.");
    setSheet(false);
  }

  if (party && party.type !== "buyer") {
    const openings = state.members.filter((member) => member.seekingInvestment);
    const thesisMatches = party.type === "investor" && party.thesis
      ? openings.filter((member) => member.seekingInvestment && thesisFit(party.thesis!, member.seekingInvestment, member.sector).met >= 2).length
      : openings.length;
    const seekers = state.members.filter((member) => member.mentorshipSought);
    const expertise = party.expertise ?? [];
    const mentorMatches = party.type === "partner"
      ? seekers.filter((member) => !expertise.length || expertise.some((tag) => member.documents.some((document) => document.type.toLowerCase().includes(tag.toLowerCase())) || familyMatches(member, tag))).length
      : seekers.length;
    return (
      <>
        <PageHeader title="Assistant" subtitle="The assistant reads buying requirements. Your desk works from the tools below, and introductions still go through the Chamber." />
        <div className="portal-metrics">
          {party.type === "investor" ? (
            <StatCard label="Investment openings" value={thesisMatches} context={`${openings.length} raising on the floor`} tone="gold" href="/market/discover?tab=investment" />
          ) : (
            <StatCard label="Mentorship seekers" value={mentorMatches} context={`${seekers.length} asked for a mentor`} tone="gold" href="/market/mentorship" />
          )}
          <StatCard label="Published floor" value={state.members.filter((member) => member.published && !member.held).length} href="/market/discover" />
        </div>
        <p className="text-sm">
          {party.type === "investor" ? (
            <NextActor href="/market/discover?tab=investment">Open investment openings</NextActor>
          ) : (
            <NextActor href="/market/mentorship">Open mentorship</NextActor>
          )}
        </p>
      </>
    );
  }

  if (!requirement) {
    return (
      <>
        <PageHeader title="Assistant" subtitle="Describe what you need in a sentence and the assistant builds a shortlist from the published floor." />
        <PortalSection title="No requirement yet">
          <p className="pad-note">This desk has no active requirement yet. Save one from <NextActor href="/market/requirements">Requirements</NextActor>, then the shortlist can be counted.</p>
        </PortalSection>
      </>
    );
  }

  const shortlisted = picked.map((id) => ranked.find((row) => row.member.id === id)?.member.name).filter(Boolean);

  return (
    <>
      <PageHeader title="Assistant" subtitle="Describe what you need in a sentence. The assistant reads the published floor and builds a shortlist. Introductions go through the Chamber." />
      <div className="discover-toolbar">
        <label className="text-sm font-semibold" htmlFor="requirement-pick">Requirement</label>
        <select id="requirement-pick" className="find w-auto" value={requirement.id} onChange={(event) => setReqId(event.target.value)}>
          {mine.map((item) => <option key={item.id} value={item.id}>{pretty(item.productFamily)} · {item.monthlyVolume.toLocaleString("en-GB")} {item.unit} a month</option>)}
        </select>
      </div>
      <Tabs current={tab} tabs={[{ id: "ask", label: "Ask" }, { id: "shortlist", label: "Shortlist" }, { id: "coverage", label: "Coverage" }, { id: "compare", label: "Compare" }]} />
      {tab === "ask" ? (
        <PortalSection title="Your requirement, in a sentence" desc="The assistant reads the product, volume, certificates and market from what you write.">
          <form onSubmit={(event) => { event.preventDefault(); saveRequirement(requirement.id, { text, productFamily: requirement.productFamily, monthlyVolume: requirement.monthlyVolume, unit: requirement.unit, certificates: requirement.certificates, market: requirement.market }); log("search", { text, requirementId: requirement.id }); }}>
            <textarea id="ask" aria-label="Requirement, in a sentence" className="intro-card__textarea text-base" rows={3} value={text} onChange={(event) => setText(event.target.value)} />
            <div className="prop-grid wide px-0">
              <div className="prop"><span>Product</span><strong>{pretty(requirement.productFamily)}</strong></div>
              <div className="prop"><span>Volume</span><strong>{requirement.monthlyVolume.toLocaleString("en-GB")} {requirement.unit} a month</strong></div>
              <div className="prop"><span>Certificates</span><strong>{requirement.certificates.join(", ") || "None named"}</strong></div>
              <div className="prop"><span>Market</span><strong>{marketName(requirement.market)}</strong></div>
            </div>
            <button className="btn-pill">Save this requirement</button>
          </form>
        </PortalSection>
      ) : null}
      {tab === "shortlist" ? (
        <PortalSection title="The top three" desc="Ranked by the same score the Chamber uses. Shortlist the ones you want to meet.">
          {ranked.slice(0, 3).map((row, index) => (
            <article key={row.member.id} className="intro-card">
              <div className="intro-card__head">
                <div>
                  <h3>{index + 1}. {row.member.name}</h3>
                  <div className="mt-1"><ScoreParts parts={row.parts} score={row.score} /></div>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  {row.gated && purposeFor(party?.type) === "buy" ? <span className="chip chip-clay">Not open for export introduction yet</span> : (
                    <button
                      className={`btn-pill btn-pill--sm${picked.includes(row.member.id) ? "" : " btn-pill--ghost"}`}
                      aria-pressed={picked.includes(row.member.id)}
                      onClick={() => { toggleShortlist(requirement.id, row.member.id); log("shortlist_add", { memberId: row.member.id, requirementId: requirement.id }); }}
                    >
                      {picked.includes(row.member.id) ? "✓ On the shortlist" : "Add to shortlist"}
                    </button>
                  )}
                  <Link className="btn-pill btn-pill--ghost btn-pill--sm" href={`/market/business/${row.member.id}?req=${requirement.id}`}>Open the file</Link>
                </div>
              </div>
              <ul className="demand-fit__reasons">{row.reasons.map((reason) => <li key={reason}>{reason}</li>)}</ul>
            </article>
          ))}
        </PortalSection>
      ) : null}
      {tab === "coverage" && cover ? (
        <PortalSection title="Can the floor cover this ask?" desc="Published monthly volume against what you asked for.">
          <div className="portal-metrics">
            <StatCard label="Strict, every certificate" value={`${cover.strict.pct}%`} detail={`${cover.strict.total.toLocaleString("en-GB")} ${requirement.unit} a month`} />
            <StatCard label="Relaxed, volume first" value={`${cover.relaxed.pct}%`} detail={`${cover.relaxed.total.toLocaleString("en-GB")} ${requirement.unit} a month`} tone="gold" />
          </div>
          <p className="portal-callout">{cover.sentence}</p>
          <button className="btn-pill btn-pill--ghost btn-pill--sm" onClick={() => log("coverage_viewed", { requirementId: requirement.id })}>Record that this coverage was read</button>
        </PortalSection>
      ) : null}
      {tab === "compare" ? (
        <PortalSection title="Compare the shortlist" desc="Side by side on the things your ask names.">
          {picked.length < 2 ? <p className="pad-note">Shortlist two businesses first, on the Shortlist tab.</p> : (
            <div className="table-wrap">
              <table className="obj-table">
                <thead><tr><th>Business</th><th className="num">Score</th><th className="num">{requirement.unit} / month</th><th className="num">Stage</th><th>Export gate</th><th>Certificates named on the ask</th></tr></thead>
                <tbody>
                  {picked.map((id) => {
                    const row = ranked.find((item) => item.member.id === id);
                    if (!row) return null;
                    return (
                      <tr key={id}>
                        <td>{row.member.name}</td>
                        <td className="num">{row.score}</td>
                        <td className="num">{monthlyVolume(row.member, { family: requirement.productFamily, unit: requirement.unit }).toLocaleString("en-GB")}</td>
                        <td className="num">{row.stage}</td>
                        <td>{row.gated ? "Closed" : "Open"}</td>
                        <td>{requirement.certificates.map((name) => {
                          const document = row.member.documents.find((item) => item.type.toLowerCase() === name.toLowerCase());
                          return `${name}: ${document?.status.replaceAll("_", " ") ?? "not on file"}`;
                        }).join(", ")}</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </PortalSection>
      ) : null}
      {picked.length && user?.counterpartyId ? (
        <div className="portal-callout assistant-send">
          <p>
            <strong>{shortlisted.length} on your shortlist:</strong> {shortlisted.join(", ")}.
          </p>
          {sheet ? (
            <>
              <p className="mt-2 text-sm">The Chamber will see this request. The member will not see your name until the introduction is made. Send one request.</p>
              <div className="mt-3 flex flex-wrap gap-2">
                <button className="btn-pill btn-pill--sm" onClick={() => send("one")}>The highest-scoring business only</button>
                {picked.length > 1 ? <button className="btn-pill btn-pill--ghost btn-pill--sm" onClick={() => send("all")}>These {picked.length} together</button> : null}
                <button className="btn-pill btn-pill--ghost btn-pill--sm" onClick={() => setSheet(false)}>Cancel</button>
              </div>
            </>
          ) : (
            <button className="btn-pill mt-3" onClick={() => setSheet(true)}>Request an introduction through the Chamber</button>
          )}
        </div>
      ) : null}
      {sent ? <p className="text-sm font-semibold">{sent}</p> : null}
    </>
  );
}

function pretty(value: string) {
  const text = value.replaceAll("_", " ");
  return text.charAt(0).toUpperCase() + text.slice(1);
}

export default function AssistantPage() {
  return <Suspense><Assistant /></Suspense>;
}

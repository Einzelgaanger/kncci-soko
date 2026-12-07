"use client";

import Link from "next/link";
import { Suspense, useEffect, useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import { Tabs } from "@/components/chrome";
import { NextActor, StatCard } from "@/components/portal";
import { thesisFit } from "@/lib/invest";
import { familyMatches } from "@/lib/match";
import { monthlyVolume, rankFor, coverage } from "@/lib/match";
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
      <div>
        <p className="kicker">Assistant</p>
        <h1 className="mt-2">Your desk works from other tools</h1>
        <p className="mt-2 max-w-xl text-sm text-muted">The assistant reads buying requirements. Your introductions still go through the Chamber.</p>
        <div className="portal-metrics mt-4">
          {party.type === "investor" ? (
            <StatCard label="Investment openings" value={thesisMatches} context={`${openings.length} raising on the floor`} tone="gold" href="/market/discover?tab=investment" />
          ) : (
            <StatCard label="Mentorship seekers" value={mentorMatches} context={`${seekers.length} asked for a mentor`} tone="gold" href="/market/mentorship" />
          )}
          <StatCard label="Published floor" value={state.members.filter((member) => member.published && !member.held).length} href="/market/discover" />
        </div>
        <p className="mt-4 text-sm">
          {party.type === "investor" ? (
            <NextActor href="/market/discover?tab=investment">Open investment openings</NextActor>
          ) : (
            <NextActor href="/market/mentorship">Open mentorship</NextActor>
          )}
        </p>
      </div>
    );
  }

  if (!requirement) {
    return (
      <div>
        <p className="kicker">Assistant</p>
        <h1 className="mt-2">Ask for a shortlist</h1>
        <p className="pad-note">This desk has no active requirement yet. Save one from Requirements, then the shortlist can be counted.</p>
      </div>
    );
  }

  return (
    <div>
      <p className="kicker">Assistant</p>
      <h1 className="mt-2">Ask for a shortlist</h1>
      <label className="mt-4 block text-sm">Requirement
        <select className="find ml-2" value={requirement.id} onChange={(event) => setReqId(event.target.value)}>
          {mine.map((item) => <option key={item.id} value={item.id}>{item.productFamily} · {item.monthlyVolume.toLocaleString("en-GB")} {item.unit}</option>)}
        </select>
      </label>
      <Tabs current={tab} tabs={[{ id: "ask", label: "Ask" }, { id: "shortlist", label: "Shortlist" }, { id: "coverage", label: "Coverage" }, { id: "compare", label: "Compare" }]} />
      {tab === "ask" ? (
        <form className="mt-6 max-w-2xl" onSubmit={(event) => { event.preventDefault(); saveRequirement(requirement.id, { text, productFamily: requirement.productFamily, monthlyVolume: requirement.monthlyVolume, unit: requirement.unit, certificates: requirement.certificates, market: requirement.market }); log("search", { text, requirementId: requirement.id }); }}>
          <label className="kicker" htmlFor="ask">Requirement, in a sentence</label>
          <textarea id="ask" className="mt-2 w-full p-4 text-lg" rows={4} value={text} onChange={(event) => setText(event.target.value)} />
          <button className="btn-pill mt-3">Save this requirement</button>
        </form>
      ) : null}
      {tab === "shortlist" ? (
        <ol className="mt-4 max-w-3xl">
          {ranked.slice(0, 3).map((row, index) => (
            <li key={row.member.id} className="grid gap-3 border-b border-line py-5 sm:grid-cols-[4.5rem_1fr]">
              <p className="figure">{row.score}</p>
              <div>
                <p className="font-display text-2xl">{index + 1}. {row.member.name}</p>
                <ul className="mt-2 space-y-1 text-sm text-muted">{row.reasons.map((reason) => <li key={reason}>{reason}</li>)}</ul>
                <div className="mt-3 flex flex-wrap items-center gap-4">
                  {row.gated && purposeFor(party?.type) === "buy" ? <p className="chip chip-clay">Not open for export introduction yet.</p> : (
                    <button className="text-sm font-bold text-lake underline" onClick={() => { toggleShortlist(requirement.id, row.member.id); log("shortlist_add", { memberId: row.member.id, requirementId: requirement.id }); }}>{picked.includes(row.member.id) ? "On the shortlist" : "Shortlist"}</button>
                  )}
                  <Link className="text-sm font-bold text-lake underline" href={`/market/business/${row.member.id}?req=${requirement.id}`}>Open the file</Link>
                </div>
              </div>
            </li>
          ))}
        </ol>
      ) : null}
      {tab === "coverage" && cover ? (
        <div className="mt-6 max-w-2xl">
          <div className="stat-row">
            <div className="stat"><p className="kicker">Strict, every certificate</p><p className="figure mt-3">{cover.strict.pct}%</p><p className="mt-2 text-sm">{cover.strict.total.toLocaleString("en-GB")} {requirement.unit}</p></div>
            <div className="stat"><p className="kicker">Relaxed, volume first</p><p className="figure mt-3">{cover.relaxed.pct}%</p><p className="mt-2 text-sm">{cover.relaxed.total.toLocaleString("en-GB")} {requirement.unit}</p></div>
          </div>
          <p className="mt-5 max-w-xl font-display text-xl leading-snug">{cover.sentence}</p>
          <button className="mt-4 text-sm font-bold text-lake underline" onClick={() => log("coverage_viewed", { requirementId: requirement.id })}>Record that this coverage was read</button>
        </div>
      ) : null}
      {tab === "compare" ? (
        picked.length < 2 ? <p className="mt-4 text-sm">Shortlist two businesses first.</p> : (
          <div className="table-wrap mt-4">
            <table className="obj-table">
              <thead><tr><th>Business</th><th>Score</th><th>kg</th><th>Stage</th><th>Gate</th><th>Certificates named on the ask</th></tr></thead>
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
                        return `${name} ${document?.status.replaceAll("_", " ") ?? "not on file"}`;
                      }).join(" · ")}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )
      ) : null}
      {picked.length && user?.counterpartyId ? (
        <button className="btn-pill mt-6" onClick={() => setSheet(true)}>
          Request an introduction through the Kenya National Chamber of Commerce and Industry
        </button>
      ) : null}
      {sent ? <p className="mt-3 text-sm">{sent}</p> : null}
      {sheet ? (
        <div className="portal-callout mt-4">
          <p>The Chamber will see this request. The member will not see your name until the introduction is made. Send one request.</p>
          <div className="mt-3 flex flex-wrap gap-2">
            <button className="btn-pill btn-pill--sm" onClick={() => send("one")}>The highest-scoring business only</button>
            {picked.length > 1 ? <button className="btn-pill btn-pill--ghost btn-pill--sm" onClick={() => send("all")}>These {picked.length} together</button> : null}
            <button className="btn-pill btn-pill--ghost btn-pill--sm" onClick={() => setSheet(false)}>Cancel</button>
          </div>
        </div>
      ) : null}
    </div>
  );
}

export default function AssistantPage() {
  return <Suspense><Assistant /></Suspense>;
}

"use client";

import Link from "next/link";
import { Suspense, useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import { SimulatedBadge, Tabs } from "@/components/chrome";
import { coverage, rankFor } from "@/lib/match";
import { useSoko } from "@/lib/store";
import type { Requirement } from "@/lib/types";

function parseAsk(text: string, base: Requirement): Requirement {
  const lowered = text.toLowerCase();
  const volume = Number((lowered.match(/(\d[\d,]*)\s*(kg|tonne|tonnes)/) ?? [])[1]?.replaceAll(",", "") ?? base.monthlyVolume);
  const unitWord = lowered.includes("tonne") ? 1000 : 1;
  const certificates = ["Organic", "Fairtrade", "HACCP", "Halal", "KEBS"].filter((name) => lowered.includes(name.toLowerCase()));
  const productFamily = lowered.includes("honey") || lowered.includes("asali") ? "honey" : lowered.includes("fish") || lowered.includes("tilapia") ? "fisheries" : base.productFamily;
  return { ...base, text, productFamily, monthlyVolume: volume * unitWord, certificates: certificates.length ? certificates : base.certificates, market: lowered.includes("sweden") || lowered.includes("europe") ? "europe" : base.market };
}

function Assistant() {
  const tab = useSearchParams().get("tab") ?? "ask";
  const { state, user, requestIntro, log } = useSoko();
  const elenaReq = state.requirements.find((item) => item.id === "R-ELENA")!;
  const [text, setText] = useState(elenaReq.text);
  const [picked, setPicked] = useState<string[]>([]);
  const requirement = useMemo(() => parseAsk(text, elenaReq), [text, elenaReq]);
  const ranked = rankFor(state.members, requirement);
  const cover = coverage(state.members, requirement);
  return (
    <div>
      <p className="kicker">Assistant</p>
      <h1 className="mt-2">Ask for a shortlist</h1>
      <Tabs current={tab} tabs={[{ id: "ask", label: "Ask" }, { id: "shortlist", label: "Shortlist" }, { id: "coverage", label: "Coverage" }, { id: "compare", label: "Compare" }]} />
      {tab === "ask" ? (
        <form className="mt-6 max-w-2xl" onSubmit={(event) => { event.preventDefault(); log("search", { text }); }}>
          <label className="kicker" htmlFor="ask">Requirement, in a sentence</label>
          <textarea id="ask" className="mt-2 w-full p-4 text-lg" rows={4} value={text} onChange={(event) => setText(event.target.value)} />
          <button className="btn mt-3">Read the requirement</button>
          <SimulatedBadge>Rule-based parser for the demo</SimulatedBadge>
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
                  {row.gated ? <p className="chip chip-clay">Mentorship route. Export introduction is closed.</p> : (
                    <button className="text-sm font-bold text-lake underline" onClick={() => { setPicked((current) => current.includes(row.member.id) ? current : [...current, row.member.id]); log("shortlist_add", { memberId: row.member.id }); }}>{picked.includes(row.member.id) ? "On the shortlist" : "Shortlist"}</button>
                  )}
                  <Link className="text-sm font-bold text-lake underline" href={`/market/business/${row.member.id}`}>Open the file</Link>
                </div>
              </div>
            </li>
          ))}
        </ol>
      ) : null}
      {tab === "coverage" ? (
        <div className="mt-6 max-w-2xl">
          <div className="stat-row">
            <div className="stat"><p className="kicker">Strict, both certificates</p><p className="figure mt-3">{cover.strict.pct}%</p><p className="mt-2 text-sm">{cover.strict.total.toLocaleString("en-GB")} kg</p></div>
            <div className="stat"><p className="kicker">Relaxed, volume first</p><p className="figure mt-3">{cover.relaxed.pct}%</p><p className="mt-2 text-sm">{cover.relaxed.total.toLocaleString("en-GB")} kg</p></div>
          </div>
          <p className="mt-5 max-w-xl font-display text-xl leading-snug">{cover.sentence}</p>
          <button className="mt-4 text-sm font-bold text-lake underline" onClick={() => log("coverage_viewed", { requirementId: requirement.id })}>Record that this coverage was read</button>
        </div>
      ) : null}
      {tab === "compare" ? <p className="mt-4 text-sm">{picked.length ? picked.join(", ") : "Shortlist two businesses first."}</p> : null}
      {picked.length && user?.counterpartyId ? (
        <button
          className="btn mt-6"
          onClick={() => {
            const ordered = [...picked].sort((a, b) => (ranked.find((row) => row.member.id === b)?.score ?? 0) - (ranked.find((row) => row.member.id === a)?.score ?? 0));
            requestIntro({ counterpartyId: user.counterpartyId!, memberIds: [ordered[0]], requirementId: "R-ELENA", purpose: "buy", message: text });
            if (ordered.length > 1) requestIntro({ counterpartyId: user.counterpartyId!, memberIds: ordered, requirementId: "R-ELENA", purpose: "buy", message: `Aggregation with ${ordered.map((id) => state.members.find((member) => member.id === id)?.name).join(" and ")}. ${text}` });
          }}
        >
          Ask KNCCI to introduce {picked.length === 1 ? "this business" : "this aggregation"}
        </button>
      ) : null}
    </div>
  );
}

export default function AssistantPage() {
  return <Suspense><Assistant /></Suspense>;
}

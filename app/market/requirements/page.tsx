"use client";

import Link from "next/link";
import { useState } from "react";
import { partyLabel } from "@/lib/access";
import { PageHeader, PortalSection, StatCard } from "@/components/portal";
import { coverage, rankFor } from "@/lib/match";
import { marketName } from "@/lib/read";
import { useSoko } from "@/lib/store";

export default function RequirementsPage() {
  const { state, user, setRequirementStatus, saveRequirement } = useSoko();
  const party = state.counterparties.find((item) => item.id === user?.counterpartyId);
  const mine = state.requirements.filter((item) => item.counterpartyId === user?.counterpartyId);
  const published = state.members.filter((member) => member.published && !member.held);
  const [edit, setEdit] = useState<string | null>(null);
  const [draft, setDraft] = useState({ text: "", monthlyVolume: 0, certificates: "", market: "domestic" });
  return (
    <>
      <PageHeader
        title="Requirements"
        subtitle={party ? `Members see ${partyLabel(party)} until the Chamber introduces you. The score and the coverage are counted from the published files.` : "Requirements on this desk."}
        actions={user?.counterpartyId ? <button className="btn-pill btn-pill--sm" onClick={() => saveRequirement("new", { text: "New requirement", productFamily: "honey", monthlyVolume: 1000, unit: "kg", certificates: [], market: "domestic" })}>New requirement</button> : null}
      />
      <div className="portal-metrics">
        <StatCard label="Asks on this desk" value={mine.length} />
        <StatCard label="Active" value={mine.filter((item) => item.status === "active").length} tone="gold" />
        <StatCard label="Published businesses" value={published.length} href="/market/discover" />
        <StatCard label="Open the assistant" value="Ask" href="/market/assistant" />
      </div>
      {mine.length === 0 ? <p className="pad-note">No requirement is filed from this desk.</p> : null}
      {mine.map((requirement) => {
        const ranked = rankFor(published, requirement);
        const cover = coverage(state.members, requirement);
        return (
          <PortalSection key={requirement.id} title={requirement.text} desc={`${requirement.monthlyVolume.toLocaleString("en-GB")} ${requirement.unit} a month · ${requirement.certificates.join(", ") || "No certificate named"} · ${marketName(requirement.market)} · ${requirement.status[0].toUpperCase()}${requirement.status.slice(1)}`}>
            <div className="prop-grid wide">
              <div className="prop"><span>Strict coverage</span><strong>{cover.strict.pct}% · {cover.strict.total.toLocaleString("en-GB")} {requirement.unit}</strong></div>
              <div className="prop"><span>Relaxed coverage</span><strong>{cover.relaxed.pct}% · {cover.relaxed.total.toLocaleString("en-GB")} {requirement.unit}</strong></div>
              <div className="prop"><span>Scored businesses</span><strong>{ranked.length}</strong></div>
              <div className="prop"><span>Cold chain</span><strong>{requirement.needsColdChain ? "Required" : "Not named"}</strong></div>
            </div>
            <p className="portal-callout">{cover.sentence}</p>
            <div className="flex flex-wrap gap-2">
              {requirement.status === "active" ? <button className="btn-pill btn-pill--ghost btn-pill--sm" onClick={() => setRequirementStatus(requirement.id, "paused")}>Pause</button> : <button className="btn-pill btn-pill--sm" onClick={() => setRequirementStatus(requirement.id, "active")}>Reopen</button>}
              <button className="btn-pill btn-pill--ghost btn-pill--sm" onClick={() => setRequirementStatus(requirement.id, "closed")}>Close</button>
              <button className="btn-pill btn-pill--ghost btn-pill--sm" onClick={() => { setEdit(requirement.id); setDraft({ text: requirement.text, monthlyVolume: requirement.monthlyVolume, certificates: requirement.certificates.join(", "), market: requirement.market }); }}>Edit</button>
            </div>
            {edit === requirement.id ? (
              <form className="offer-card" onSubmit={(event) => { event.preventDefault(); saveRequirement(requirement.id, { text: draft.text, monthlyVolume: Number(draft.monthlyVolume), certificates: draft.certificates.split(",").map((item) => item.trim()).filter(Boolean), market: draft.market as typeof requirement.market }); setEdit(null); }}>
                <div className="offer-card__fields">
                  <label className="col-span-full">
                    <span>Requirement, in a sentence</span>
                    <input className="find w-full max-w-none" value={draft.text} onChange={(event) => setDraft({ ...draft, text: event.target.value })} />
                  </label>
                  <label>
                    <span>{requirement.unit} per month</span>
                    <input className="find" type="number" min={0} value={draft.monthlyVolume} onChange={(event) => setDraft({ ...draft, monthlyVolume: Number(event.target.value) })} />
                  </label>
                  <label>
                    <span>Certificates</span>
                    <input className="find" placeholder="Organic, Fairtrade" value={draft.certificates} onChange={(event) => setDraft({ ...draft, certificates: event.target.value })} />
                  </label>
                  <label>
                    <span>Market</span>
                    <select className="find" value={draft.market} onChange={(event) => setDraft({ ...draft, market: event.target.value })}>
                      {["domestic", "europe", "gulf", "eac", "comesa", "asia"].map((market) => <option key={market} value={market}>{marketName(market)}</option>)}
                    </select>
                  </label>
                </div>
                <div className="mt-3 flex gap-2">
                  <button className="btn-pill btn-pill--sm" type="submit">Save requirement</button>
                  <button className="btn-pill btn-pill--ghost btn-pill--sm" type="button" onClick={() => setEdit(null)}>Cancel</button>
                </div>
              </form>
            ) : null}
            <div className="table-wrap">
              <table className="obj-table">
                <thead><tr><th>Rank</th><th>Business</th><th className="num">Score</th><th className="num">Stage</th><th>Export gate</th><th>Reading</th></tr></thead>
                <tbody>
                  {ranked.slice(0, 8).map((row, index) => (
                    <tr key={row.member.id}>
                      <td className="num">{index + 1}</td>
                      <td className="whitespace-nowrap font-semibold"><Link href={`/market/business/${row.member.id}`}>{row.member.name}</Link></td>
                      <td className="num">{row.score}</td>
                      <td className="num">{row.stage}</td>
                      <td>{row.gated ? "Closed" : "Open"}</td>
                      <td className="text-xs text-muted">{row.reasons.join(" ")}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </PortalSection>
        );
      })}
    </>
  );
}

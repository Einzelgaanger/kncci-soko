"use client";

import { partyLabel } from "@/lib/access";
import { PageHeader, PortalSection, RuleCard, ScoreParts, StatCard } from "@/components/portal";
import { monthlyKg } from "@/lib/read";
import { familyMatches, readyForAsk, scoreBusiness } from "@/lib/match";
import { useSoko } from "@/lib/store";

export default function DemandPage() {
  const { state, user } = useSoko();
  const member = state.members.find((item) => item.id === user?.memberId);
  const visible = state.requirements.filter((requirement) => requirement.showAnonymised && requirement.status === "active" && member && familyMatches(member, requirement.productFamily));
  const scored = visible.map((requirement) => ({ requirement, fit: member ? scoreBusiness(member, requirement) : null, party: state.counterparties.find((item) => item.id === requirement.counterpartyId) }));
  return (
    <>
      <PageHeader title="Demand you can see" subtitle="The buyer's name stays with the Chamber. You see the volume, the certificates, the market, and how your file scores against that ask." />
      <div className="portal-metrics">
        <StatCard label="Visible asks" value={visible.length} />
        <StatCard label="Your volume" value={member ? monthlyKg(member).toLocaleString("en-GB") : "—"} detail="kg / month" />
        <StatCard label="Best score" value={scored.reduce((best, row) => Math.max(best, row.fit?.score ?? 0), 0)} />
        <StatCard label="Export gate" value={scored.some((row) => row.fit?.gated) ? "Closed" : "Open"} tone={scored.some((row) => row.fit?.gated) ? "gold" : "lime"} />
      </div>
      {scored.length === 0 ? <p className="pad-note">No anonymised requirement in your sector yet.</p> : null}
      {scored.map(({ requirement, fit, party }) => (
        <PortalSection key={requirement.id} title={party ? partyLabel(party, requirement.productFamily) : "A buyer"} desc={requirement.text}>
          <div className="prop-grid wide">
            <div className="prop"><span>Asked</span><strong>{requirement.monthlyVolume.toLocaleString("en-GB")} {requirement.unit}</strong></div>
            <div className="prop"><span>Certificates</span><strong>{requirement.certificates.join(", ") || "None named"}</strong></div>
            <div className="prop"><span>Market</span><strong>{requirement.market}</strong></div>
            <div className="prop"><span>Score</span><strong>{fit?.score ?? "—"}{fit?.gated ? " · closed" : ""}</strong>{fit ? <ScoreParts parts={fit.parts} score={fit.score} /> : null}</div>
            {fit && member ? <RuleCard title={readyForAsk(member, requirement).ready ? "Ready for this ask" : "Not ready for this ask"} rules={readyForAsk(member, requirement).rules} /> : null}
          </div>
          {fit ? (
            <div className="table-wrap">
              <table className="obj-table">
                <thead><tr><th>Reading</th></tr></thead>
                <tbody>{fit.reasons.map((reason) => <tr key={reason}><td>{reason}</td></tr>)}</tbody>
              </table>
            </div>
          ) : null}
        </PortalSection>
      ))}
    </>
  );
}

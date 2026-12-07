"use client";

import { Suspense } from "react";
import { useSearchParams } from "next/navigation";
import { Tabs } from "@/components/chrome";
import { BusinessFilePreview } from "@/components/business-file";
import { PageHeader, PortalSection, ScoreParts } from "@/components/portal";
import { partyLabel } from "@/lib/access";
import { rankFor } from "@/lib/match";
import { monthlyKg } from "@/lib/read";
import { useSoko } from "@/lib/store";

function Preview() {
  const tab = useSearchParams().get("tab") ?? "fit";
  const { state, user } = useSoko();
  const member = state.members.find((item) => item.id === user?.memberId);
  const requirement = state.requirements.find((item) => item.status === "active" && item.productFamily === member?.sector);
  const ranked = requirement ? rankFor(state.members, requirement) : [];
  const place = ranked.findIndex((row) => row.member.id === member?.id);
  const party = requirement ? state.counterparties.find((item) => item.id === requirement.counterpartyId) : undefined;
  const mine = ranked.find((row) => row.member.id === member?.id);
  return (
    <>
      <PageHeader title="How buyers see you" subtitle="Each tab renders the file buyers actually read. Contact opens only after the Chamber introduces you. Voice never appears here." />
      <Tabs current={tab} tabs={[{ id: "public", label: "Public" }, { id: "buyer", label: "Signed-in buyer" }, { id: "after", label: "After introduction" }, { id: "fit", label: "Fit check" }]} />
      {tab === "public" && member ? (
        <BusinessFilePreview memberId={member.id} mode="public" frameTitle="What anyone sees" />
      ) : null}
      {tab === "buyer" && member ? (
        <BusinessFilePreview memberId={member.id} mode="buyer" requirement={requirement} frameTitle="Signed-in buyer" />
      ) : null}
      {tab === "after" && member ? (
        <BusinessFilePreview memberId={member.id} mode="after" requirement={requirement} frameTitle="After the Chamber introduces you" />
      ) : null}
      {tab === "fit" && member && requirement && party ? (
        <PortalSection title={`${partyLabel(party, requirement.productFamily)} · ${requirement.monthlyVolume.toLocaleString("en-GB")} ${requirement.unit}`} desc={mine ? `You rank ${place + 1} of ${ranked.length}. Score ${mine.score}. ${mine.gated ? "The export introduction is closed." : "The export introduction is open."}` : "This ask does not score your file."}>
          {mine ? <ScoreParts parts={mine.parts} score={mine.score} /> : null}
          <div className="mt-3 flex flex-wrap gap-1" aria-label="Rank strip">
            {ranked.slice(0, 12).map((row, index) => (
              <span
                key={row.member.id}
                title={`Rank ${index + 1}`}
                style={{
                  width: 10,
                  height: 10,
                  borderRadius: 999,
                  background: row.member.id === member.id ? "#D3F36B" : "#0E1F1A",
                  opacity: row.member.id === member.id ? 1 : 0.35,
                }}
              />
            ))}
          </div>
          <div className="table-wrap mt-4">
            <table className="obj-table">
              <thead><tr><th>Rank</th><th>Business</th><th>Score</th><th>kg</th><th>You</th></tr></thead>
              <tbody>
                {ranked.slice(0, 8).map((row, index) => (
                  <tr key={row.member.id}>
                    <td className="num">{index + 1}</td>
                    <td>{row.member.id === member.id ? row.member.name : "Another published business"}</td>
                    <td className="num">{row.score}</td>
                    <td className="num">{monthlyKg(row.member).toLocaleString("en-GB")}</td>
                    <td>{row.member.id === member.id ? "Yes" : ""}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          {mine ? <ul className="pad-note">{mine.reasons.map((reason) => <li key={reason}>{reason}</li>)}</ul> : null}
        </PortalSection>
      ) : null}
      {tab === "fit" && !requirement ? <p className="pad-note">No active requirement in your sector.</p> : null}
    </>
  );
}

export default function PreviewPage() {
  return <Suspense><Preview /></Suspense>;
}
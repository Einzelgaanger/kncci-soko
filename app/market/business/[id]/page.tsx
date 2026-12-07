"use client";

import { useParams, useSearchParams } from "next/navigation";
import { Suspense } from "react";
import { StatusChip, Tabs } from "@/components/chrome";
import { PageHeader, StatCard } from "@/components/portal";
import { gated, readinessStage, scoreBusiness } from "@/lib/match";
import { monthlyKg, placePath, verifiedDocs } from "@/lib/read";
import { useSoko } from "@/lib/store";

function FilePage() {
  const params = useParams<{ id: string }>();
  const search = useSearchParams();
  const tab = search.get("tab") ?? "offer";
  const { state, user, log } = useSoko();
  const member = state.members.find((item) => item.id === params.id);
  const requested = search.get("req");
  const own = state.requirements.filter((item) => item.counterpartyId === user?.counterpartyId && item.status === "active");
  const requirement = own.find((item) => item.id === requested) ?? own[0];
  if (!member) return <p className="pad-note">That business is not available.</p>;
  const fit = requirement && requirement.productFamily === member.sector ? scoreBusiness(member, requirement) : requirement ? scoreBusiness(member, requirement) : null;
  const stands = state.stands.filter((stand) => stand.memberId === member.id);
  return (
    <>
      <PageHeader title={member.name} subtitle={`${member.sector} · ${placePath(member.placeId, state.gazetteer)}. Contact stays hidden until the Chamber introduces you.`} />
      <div className="portal-metrics">
        <StatCard label="Volume" value={monthlyKg(member).toLocaleString("en-GB")} detail="kg / month" />
        <StatCard label="Documents" value={`${verifiedDocs(member)}/${member.documents.length}`} />
        <StatCard label="Stage" value={readinessStage(member)} tone={gated(member) ? "gold" : "lime"} detail={gated(member) ? "Export introduction closed" : "Export introduction open"} />
        <StatCard label="Fit" value={fit && fit.score > 0 ? fit.score : "—"} detail={requirement?.productFamily} />
      </div>
      <Tabs current={tab} tabs={[{ id: "offer", label: "Offer" }, { id: "documents", label: "Documents" }, { id: "place", label: "Place" }, { id: "fit", label: "Fit" }, { id: "events", label: "Events" }]} />
      {tab === "offer" ? (
        <div className="table-wrap" style={{ marginTop: "0.75rem" }}>
          <table className="obj-table">
            <thead><tr><th>Product</th><th>kg / month</th><th>Minimum</th><th>Season</th></tr></thead>
            <tbody>
              {member.products.map((product) => (
                <tr key={product.id}><td>{product.name}</td><td className="num">{product.monthlyVolume?.toLocaleString("en-GB")} {product.unit}</td><td className="num">{product.minQty ?? "—"}</td><td className="mono">{product.seasonMonths.join(", ") || "—"}</td></tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : null}
      {tab === "documents" ? (
        <ul className="mt-4">
          {member.documents.map((document) => (
            <li key={document.type} className="flex justify-between border-b border-line py-2" onMouseEnter={() => log("doc_status_viewed", { memberId: member.id, type: document.type })}>
              <span>{document.type}{document.expiry ? ` · expires ${document.expiry}` : ""}</span><StatusChip status={document.status} />
            </li>
          ))}
        </ul>
      ) : null}
      {tab === "place" ? (
        <div className="prop-grid" style={{ marginTop: "0.75rem" }}>
          <div className="prop"><span>Path</span><strong>{placePath(member.placeId, state.gazetteer)}</strong></div>
          <div className="prop"><span>Markets</span><strong>{member.targetMarkets.join(", ") || "—"}</strong></div>
        </div>
      ) : null}
      {tab === "fit" && fit ? (
        <div className="mt-4">
          <p className="text-2xl font-bold">{fit.score}</p>
          <ul className="mt-2 list-disc pl-5 text-sm">{fit.reasons.map((reason) => <li key={reason}>{reason}</li>)}</ul>
          {gated(member) ? <p className="mt-3 bg-[#fff8e0] px-2 py-2 text-sm text-[#8a6a00]">The Chamber is supporting this business through mentorship. Not available for export introductions.</p> : null}
        </div>
      ) : null}
      {tab === "events" ? (
        <div className="table-wrap" style={{ marginTop: "0.75rem" }}>
          <table className="obj-table">
            <thead><tr><th>Event</th><th>Hall</th><th>Distance</th><th>Contacts</th></tr></thead>
            <tbody>
              {stands.map((stand) => {
                const event = state.events.find((item) => item.id === stand.eventId);
                return <tr key={stand.eventId}><td>{event?.name ?? stand.eventId}</td><td>{stand.hall}</td><td>{stand.distanceBand}</td><td className="num">{stand.contacts3Days ?? "—"}</td></tr>;
              })}
            </tbody>
          </table>
          <p className="pad-note">Hall and distance sit on the event floor. Contact details stay hidden until the Chamber introduces you.</p>
        </div>
      ) : null}
    </>
  );
}

export default function MarketBusinessPage() {
  return <Suspense><FilePage /></Suspense>;
}

"use client";

import Link from "next/link";
import { useParams, useSearchParams } from "next/navigation";
import { Suspense } from "react";
import { StatusChip, Tabs } from "@/components/chrome";
import { PageHeader, PortalSection, ScoreParts, StatCard } from "@/components/portal";
import { gated, readinessStage, scoreBusiness } from "@/lib/match";
import { BAND_LABELS, MONTH_NAMES, displayEventName, marketName, monthlyKg, placePath, showDates, verifiedDocs } from "@/lib/read";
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
      <PageHeader
        title={member.name}
        subtitle={`${member.sector[0].toUpperCase()}${member.sector.slice(1)} · ${placePath(member.placeId, state.gazetteer)}. Contact stays hidden until the Chamber introduces you.`}
        actions={requirement ? <Link className="btn-pill btn-pill--sm" href="/market/assistant?tab=shortlist">Shortlist in the assistant</Link> : null}
      />
      <div className="portal-metrics">
        <StatCard label="Volume" value={monthlyKg(member).toLocaleString("en-GB")} detail="kg / month" />
        <StatCard label="Documents verified" value={`${verifiedDocs(member)} of ${member.documents.length}`} />
        <StatCard label="Export readiness" value={`Stage ${readinessStage(member)}`} tone={gated(member) ? "gold" : "lime"} detail={gated(member) ? "Export introduction closed" : "Export introduction open"} />
        <StatCard label="Fit with your ask" value={fit && fit.score > 0 ? `${fit.score} of 100` : "—"} detail={requirement ? `${requirement.productFamily[0].toUpperCase()}${requirement.productFamily.slice(1)} · ${requirement.monthlyVolume.toLocaleString("en-GB")} ${requirement.unit}` : undefined} />
      </div>
      <Tabs current={tab} tabs={[{ id: "offer", label: "Offer" }, { id: "documents", label: "Documents" }, { id: "place", label: "Place" }, { id: "fit", label: "Fit" }, { id: "events", label: "Events" }]} />
      {tab === "offer" ? (
        <PortalSection title="Offer" desc="Volume, minimum order and season as published.">
          <div className="table-wrap">
            <table className="obj-table">
              <thead><tr><th>Product</th><th>Per month</th><th>Minimum order</th><th>Season</th></tr></thead>
              <tbody>
                {member.products.map((product) => (
                  <tr key={product.id}>
                    <td>{product.name}</td>
                    <td className="num">{product.monthlyVolume != null ? `${product.monthlyVolume.toLocaleString("en-GB")} ${product.unit}` : "—"}</td>
                    <td className="num">{product.minQty != null ? `${product.minQty.toLocaleString("en-GB")} ${product.unit}` : "—"}</td>
                    <td>{product.seasonMonths.length === 12 ? "All year" : product.seasonMonths.map((month) => MONTH_NAMES[month - 1]).join(", ") || "—"}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </PortalSection>
      ) : null}
      {tab === "documents" ? (
        <PortalSection title="Documents" desc="Status only. The files stay with the Chamber.">
          {member.documents.map((document) => (
            <div key={document.type} className="desk-row" onMouseEnter={() => log("doc_status_viewed", { memberId: member.id, type: document.type })}>
              <span>{document.type}{document.expiry ? <span className="text-sm text-muted"> · expires {document.expiry}</span> : null}</span>
              <StatusChip status={document.status} />
            </div>
          ))}
          {member.documents.length === 0 ? <p className="pad-note">No documents on file.</p> : null}
        </PortalSection>
      ) : null}
      {tab === "place" ? (
        <PortalSection title="Place" desc="Where the business is filed, and the markets it names.">
          <div className="prop-grid">
            <div className="prop"><span>Location</span><strong>{placePath(member.placeId, state.gazetteer)}</strong></div>
            <div className="prop"><span>Markets</span><strong>{member.targetMarkets.map(marketName).join(", ") || "—"}</strong></div>
          </div>
        </PortalSection>
      ) : null}
      {tab === "fit" ? (
        <PortalSection title="Fit with your ask" desc={requirement ? requirement.text : "No active requirement on this desk."}>
          {fit ? (
            <div>
              <ScoreParts parts={fit.parts} score={fit.score} />
              <ul className="demand-fit__reasons">{fit.reasons.map((reason) => <li key={reason}>{reason}</li>)}</ul>
              {gated(member) ? <p className="mt-3 rounded bg-[#fff8e0] px-2 py-2 text-sm text-[#8a6a00]">The Chamber is supporting this business through mentorship. Not available for export introductions.</p> : null}
            </div>
          ) : <p className="pad-note">Save a requirement to see how this business scores against it.</p>}
        </PortalSection>
      ) : null}
      {tab === "events" ? (
        <PortalSection title="Events" desc="Hall and distance sit on the event floor. Contact details stay hidden until the Chamber introduces you.">
          {stands.length ? (
            <div className="table-wrap">
              <table className="obj-table">
                <thead><tr><th>Event</th><th>When</th><th>Hall</th><th>Distance</th><th className="num">Contacts</th></tr></thead>
                <tbody>
                  {stands.map((stand) => {
                    const event = state.events.find((item) => item.id === stand.eventId);
                    return (
                      <tr key={stand.eventId}>
                        <td>{event ? displayEventName(event.name) : stand.eventId}</td>
                        <td className="whitespace-nowrap">{event ? showDates(event.dates) : "—"}</td>
                        <td>{stand.hall}</td>
                        <td>{BAND_LABELS[stand.distanceBand] ?? stand.distanceBand}</td>
                        <td className="num">{stand.contacts3Days ?? "—"}</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          ) : <p className="pad-note">No stand on file.</p>}
        </PortalSection>
      ) : null}
    </>
  );
}

export default function MarketBusinessPage() {
  return <Suspense><FilePage /></Suspense>;
}

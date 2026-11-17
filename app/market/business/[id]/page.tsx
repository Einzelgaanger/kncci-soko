"use client";

import { useParams } from "next/navigation";
import { Suspense } from "react";
import { useSearchParams } from "next/navigation";
import { StatusChip, Tabs } from "@/components/chrome";
import { gated, scoreBusiness } from "@/lib/match";
import { useSoko } from "@/lib/store";

function FilePage() {
  const params = useParams<{ id: string }>();
  const tab = useSearchParams().get("tab") ?? "offer";
  const { state, log } = useSoko();
  const member = state.members.find((item) => item.id === params.id);
  const requirement = state.requirements.find((item) => item.id === "R-ELENA");
  if (!member) return <p>That business is not available.</p>;
  const fit = requirement ? scoreBusiness(member, requirement) : null;
  return (
    <div>
      <h1 className="font-display text-4xl">{member.name}</h1>
      <p className="text-muted">{member.sector}</p>
      <Tabs current={tab} tabs={[{ id: "offer", label: "Offer" }, { id: "documents", label: "Documents" }, { id: "place", label: "Place" }, { id: "fit", label: "Fit" }, { id: "events", label: "Events" }]} />
      {tab === "offer" ? member.products.map((product) => <p key={product.id} className="mt-3">{product.name} · {product.monthlyVolume} {product.unit}</p>) : null}
      {tab === "documents" ? (
        <ul className="mt-4">
          {member.documents.map((document) => (
            <li key={document.type} className="flex justify-between border-b border-line py-2" onMouseEnter={() => log("doc_status_viewed", { memberId: member.id, type: document.type })}>
              <span>{document.type}</span><StatusChip status={document.status} />
            </li>
          ))}
        </ul>
      ) : null}
      {tab === "place" ? <p className="mt-4">{state.gazetteer.find((place) => place.id === member.placeId)?.name}</p> : null}
      {tab === "fit" && fit ? (
        <div className="mt-4">
          <p className="text-2xl font-bold">{fit.score}</p>
          <ul className="mt-2 list-disc pl-5 text-sm">{fit.reasons.map((reason) => <li key={reason}>{reason}</li>)}</ul>
          {gated(member) ? <p className="mt-3 bg-line px-2 py-2 text-sm">KNCCI is supporting this business through mentorship. Not available for export introductions.</p> : null}
        </div>
      ) : null}
      {tab === "events" ? <p className="mt-4 text-sm">Hall and distance sit on the event floor. Contact details stay hidden until KNCCI introduces you.</p> : null}
    </div>
  );
}

export default function MarketBusinessPage() {
  return <Suspense><FilePage /></Suspense>;
}

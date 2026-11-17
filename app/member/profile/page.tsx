"use client";

import { Suspense } from "react";
import { useSearchParams } from "next/navigation";
import { StatusChip, Tabs } from "@/components/chrome";
import { useSoko } from "@/lib/store";
import type { DocStatus } from "@/lib/types";

function Profile() {
  const search = useSearchParams();
  const tab = search.get("tab") ?? "identity";
  const { state, user, setDocument } = useSoko();
  const member = state.members.find((item) => item.id === user?.memberId);
  if (!member) return null;
  const statuses: DocStatus[] = ["verified", "submitted", "in_progress", "not_started", "missing"];
  return (
    <div>
      <h1 className="font-display text-4xl">Profile</h1>
      <Tabs current={tab} tabs={["identity", "place", "products", "licences", "markets", "investment", "voice"].map((id) => ({ id, label: id[0].toUpperCase() + id.slice(1) }))} />
      {tab === "identity" ? <p className="mt-4">{member.contact} · {member.sector}</p> : null}
      {tab === "place" ? <p className="mt-4">{state.gazetteer.find((place) => place.id === member.placeId)?.name}</p> : null}
      {tab === "products" ? member.products.map((product) => <p key={product.id} className="mt-3">{product.name} · {product.monthlyVolume} {product.unit}/month</p>) : null}
      {tab === "licences" ? (
        <ul className="mt-4 space-y-3">
          {member.documents.map((document) => (
            <li key={document.type} className="flex flex-wrap items-center justify-between gap-3 border-b border-line py-2">
              <span>{document.type}</span>
              <StatusChip status={document.status} />
              <select
                className="border border-line bg-paper px-2 py-1 text-sm"
                value={document.status}
                onChange={(event) => setDocument(member.id, document.type, event.target.value as DocStatus, event.target.value === "in_progress" ? "scan.jpg" : undefined)}
              >
                {statuses.map((status) => <option key={status} value={status}>{status.replaceAll("_", " ")}</option>)}
              </select>
            </li>
          ))}
        </ul>
      ) : null}
      {tab === "markets" ? <p className="mt-4">{member.targetMarkets.join(", ")}</p> : null}
      {tab === "investment" ? <p className="mt-4">{member.seekingInvestment ? member.seekingInvestment.useOfFunds : "Not raising."}</p> : null}
      {tab === "voice" ? <p className="mt-4 text-sm">Complaints stay with KNCCI. They are not printed on the public profile.</p> : null}
    </div>
  );
}

export default function ProfilePage() {
  return <Suspense><Profile /></Suspense>;
}

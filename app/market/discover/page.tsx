"use client";

import Link from "next/link";
import { Suspense, useState } from "react";
import { useSearchParams } from "next/navigation";
import { Tabs } from "@/components/chrome";
import { countyOf } from "@/lib/hearing";
import { useSoko } from "@/lib/store";

function Discover() {
  const tab = useSearchParams().get("tab") ?? "browse";
  const { state, user, log } = useSoko();
  const [q, setQ] = useState("");
  const party = state.counterparties.find((item) => item.id === user?.counterpartyId);
  const rows = state.members.filter((member) => member.published && !member.held && (`${member.name} ${member.sector}`.toLowerCase().includes(q.toLowerCase())));
  return (
    <div>
      <p className="kicker">Discover</p>
      <h1 className="mt-2">The published floor</h1>
      <Tabs current={tab} tabs={[{ id: "browse", label: "Browse" }, { id: "map", label: "Map" }, ...(party?.type === "investor" ? [{ id: "investment", label: "Investment openings" }] : [])]} />
      {tab === "browse" ? (
        <div className="mt-4">
          <input className="w-full max-w-xl px-4 py-3 text-lg" value={q} placeholder="Honey, nuts, fish…" onChange={(event) => { setQ(event.target.value); log("search", { q: event.target.value }); }} />
          <div className="directory max-w-3xl">
            {rows.map((member) => {
              const place = state.gazetteer.find((item) => item.id === member.placeId);
              return (
                <Link key={member.id} className="directory-row" href={`/market/business/${member.id}`} onClick={() => log("view_business", { memberId: member.id })}>
                  <span className="directory-main">
                    <span className="biz-name">{member.name}</span>
                    <span className="mt-0.5 block text-sm capitalize text-muted">{member.sector}{place ? ` · ${place.name}` : ""}</span>
                  </span>
                </Link>
              );
            })}
          </div>
        </div>
      ) : null}
      {tab === "map" ? (
        <ul className="mt-4 grid gap-3 sm:grid-cols-3">
          {state.gazetteer.filter((place) => place.level === "county").map((place) => (
            <li key={place.id} className="border border-line p-3">{place.name}<span className="block text-sm text-muted">{state.members.filter((member) => member.published && countyOf(member.placeId, state.gazetteer) === place.id).length}</span></li>
          ))}
        </ul>
      ) : null}
      {tab === "investment" ? (
        <ul className="mt-4 space-y-3">
          {state.members.filter((member) => member.seekingInvestment).map((member) => (
            <li key={member.id}><Link href={`/market/business/${member.id}`} className="font-bold">{member.name}</Link><span className="block text-sm">{member.seekingInvestment?.instrument} · {member.seekingInvestment?.band} · {member.seekingInvestment?.useOfFunds}</span></li>
          ))}
        </ul>
      ) : null}
    </div>
  );
}

export default function DiscoverPage() {
  return <Suspense><Discover /></Suspense>;
}

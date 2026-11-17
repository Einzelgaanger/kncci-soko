"use client";

import Link from "next/link";
import { useParams, useSearchParams } from "next/navigation";
import { Suspense } from "react";
import { PublicBar, StatusChip, Tabs } from "@/components/chrome";
import { Breadcrumbs } from "@/components/civic";
import { countyOf } from "@/lib/hearing";
import { useSoko } from "@/lib/store";

function BusinessFile() {
  const params = useParams<{ id: string }>();
  const search = useSearchParams();
  const tab = search.get("tab") ?? "offer";
  const { state } = useSoko();
  const member = state.members.find((item) => item.id === params.id);
  if (!member || !member.published) {
    return (
      <div>
        <PublicBar />
        <div className="gov-width">
          <Breadcrumbs items={[{ href: "/", label: "Home" }, { href: "/business", label: "Business" }]} />
          <p id="main" className="sheet">That business is not on the public marketplace.</p>
        </div>
      </div>
    );
  }
  const place = state.gazetteer.find((item) => item.id === member.placeId);
  const county = state.gazetteer.find((item) => item.id === countyOf(member.placeId, state.gazetteer));
  const volume = member.products.find((product) => product.monthlyVolume)?.monthlyVolume;
  return (
    <div>
      <PublicBar action={<Link href="/" className="text-sm font-bold">All businesses</Link>} />
      <div className="gov-width">
        <Breadcrumbs items={[{ href: "/", label: "Home" }, { href: `/business/${member.id}`, label: member.name }]} />
      </div>
      <main id="main" className="gov-width sheet">
        <p className="kicker capitalize">{member.sector}</p>
        <h1 className="mt-2">{member.name}</h1>
        <p className="mt-2 text-lg text-muted">{place?.name}{county ? `, ${county.name}` : ""}{volume ? ` · about ${volume.toLocaleString("en-GB")} kg a month` : ""}</p>
        <p className="mt-4 max-w-xl">This is the public file. It shows the offer, the place, and the status of each document. To be introduced to this business, sign in as a buyer and request an introduction through the Kenya National Chamber of Commerce and Industry. The phone number and email stay with the Chamber until that introduction is made.</p>
        <Tabs current={tab} tabs={[{ id: "offer", label: "Offer" }, { id: "documents", label: "Documents" }, { id: "place", label: "Place" }, { id: "events", label: "Events" }]} />
        {tab === "offer" ? (
          <ul className="directory">
            {member.products.map((product) => (
              <li key={product.id} className="directory-row">
                <span className="directory-main">
                  <span className="biz-name">{product.name}</span>
                  <span className="mt-0.5 block text-sm text-muted">From {product.minQty ?? "—"} {product.unit}</span>
                </span>
                <span className="shrink-0 text-sm">{product.monthlyVolume ? `${product.monthlyVolume.toLocaleString("en-GB")} ${product.unit ?? ""} / month` : ""}</span>
              </li>
            ))}
          </ul>
        ) : null}
        {tab === "documents" ? (
          <ul className="mt-2">
            {member.documents.map((document) => (
              <li key={document.type} className="flex items-center justify-between gap-3 border-b border-line py-3">
                <span className="font-display text-xl">{document.type}</span>
                <StatusChip status={document.status} />
              </li>
            ))}
          </ul>
        ) : null}
        {tab === "place" ? <p className="mt-6 font-display text-2xl">{place?.name}, {county?.name}</p> : null}
        {tab === "events" ? (
          <ul className="directory">
            {state.stands.filter((stand) => stand.memberId === member.id).map((stand) => {
              const event = state.events.find((item) => item.id === stand.eventId);
              return (
                <li key={stand.eventId} className="directory-row">
                  <span className="directory-main">
                    <span className="biz-name">{event?.name}</span>
                    <span className="mt-0.5 block text-sm capitalize text-muted">Hall {stand.hall} · {stand.distanceBand} of the entrance</span>
                  </span>
                </li>
              );
            })}
          </ul>
        ) : null}
      </main>
    </div>
  );
}

export default function BusinessPage() {
  return (
    <Suspense fallback={<p className="p-8 text-sm">Opening the business…</p>}>
      <BusinessFile />
    </Suspense>
  );
}

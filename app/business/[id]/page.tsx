"use client";

import Link from "next/link";
import { useParams, useSearchParams } from "next/navigation";
import { Suspense } from "react";
import { ArrowLeftIcon } from "lucide-react";
import { StatusChip, Tabs } from "@/components/chrome";
import { Breadcrumbs } from "@/components/civic";
import { Glow, SiteFooter, SiteNav } from "@/components/site";
import { CountyPanel } from "@/components/portal";
import { eventPhase } from "@/lib/access";
import { countyOf } from "@/lib/hearing";
import { placePath } from "@/lib/read";
import { useSoko } from "@/lib/store";

function BusinessFile() {
  const params = useParams<{ id: string }>();
  const search = useSearchParams();
  const tab = search.get("tab") ?? "offer";
  const { state, user } = useSoko();
  const member = state.members.find((item) => item.id === params.id);
  if (!member || !member.published) {
    return (
      <div className="mx-auto max-w-5xl px-4 py-12">
        <Breadcrumbs items={[{ href: "/", label: "Home" }, { href: "/directory", label: "Directory" }]} />
        <p className="card mt-6 p-6!">That business is not on the public marketplace.</p>
      </div>
    );
  }
  const place = state.gazetteer.find((item) => item.id === member.placeId);
  const county = state.gazetteer.find((item) => item.id === countyOf(member.placeId, state.gazetteer));
  const volume = member.products.find((product) => product.monthlyVolume)?.monthlyVolume;
  return (
    <div className="relative isolate">
      <Glow className="h-130 opacity-80" />
      <div className="mx-auto max-w-5xl px-4 py-12 md:py-16">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <Breadcrumbs items={[{ href: "/", label: "Home" }, { href: "/directory", label: "Directory" }, { href: `/business/${member.id}`, label: member.name }]} />
          <Link href="/directory" className="text-link text-sm">
            <ArrowLeftIcon aria-hidden /> All businesses
          </Link>
        </div>
        <p className="eyebrow mt-10">{member.sector}</p>
        <span className="eyebrow-rule mt-3" aria-hidden />
        <h1 className="gradient-ink mt-5 text-4xl font-semibold md:text-5xl">{member.name}</h1>
        <p className="mt-3 text-lg text-sage">{place?.name}{county ? `, ${county.name}` : ""}{volume ? ` · about ${volume.toLocaleString("en-GB")} kg a month` : ""}</p>
        <p className="mt-4 max-w-2xl text-slate-700">This is the public file. It shows the offer, the place, and the status of each document. The phone number and email stay with the Chamber until an introduction is made.</p>
        <div className="mt-5 flex flex-wrap gap-3">
          <Link className="btn-pill" href={user && (user.role === "buyer" || user.role === "investor" || user.role === "partner") ? `/market/business/${member.id}` : `/signin?next=/market/business/${member.id}`}>Ask the Chamber about this business</Link>
          <Link className="btn-pill btn-pill--ghost" href={`/contact?business=${member.id}`}>No account? Write to the Chamber</Link>
        </div>
        <Tabs current={tab} tabs={[{ id: "offer", label: "Offer" }, { id: "documents", label: "Documents" }, { id: "place", label: "Place" }, { id: "events", label: "Events" }]} />
        <div className="mt-6">
          {tab === "offer" ? (
            <ul className="directory">
              {member.products.map((product) => (
                <li key={product.id} className="directory-row">
                  <span className="directory-main">
                    <span className="biz-name">{product.name}</span>
                    <span className="mt-0.5 block text-sm text-sage">From {product.minQty ?? "—"} {product.unit}</span>
                  </span>
                  <span className="shrink-0 text-sm font-medium">{product.monthlyVolume ? `${product.monthlyVolume.toLocaleString("en-GB")} ${product.unit ?? ""} / month` : ""}</span>
                </li>
              ))}
            </ul>
          ) : null}
          {tab === "documents" ? (
            <ul className="directory">
              {member.documents.map((document) => (
                <li key={document.type} className="directory-row">
                  <span className="biz-name">{document.type}</span>
                  <StatusChip status={document.status} />
                </li>
              ))}
            </ul>
          ) : null}
          {tab === "place" ? (
            <div className="card">
              <CountyPanel
                path={placePath(member.placeId, state.gazetteer)}
                peers={state.members.filter((item) => item.published && !item.held && item.id !== member.id && countyOf(item.placeId, state.gazetteer) === countyOf(member.placeId, state.gazetteer)).length}
                note={
                  <p className="mt-3 text-sm text-sage">
                    {[...new Set(state.members.filter((item) => item.published && !item.held && countyOf(item.placeId, state.gazetteer) === countyOf(member.placeId, state.gazetteer)).map((item) => item.sector))].sort().map((sec) => {
                      const n = state.members.filter((item) => item.published && !item.held && countyOf(item.placeId, state.gazetteer) === countyOf(member.placeId, state.gazetteer) && item.sector === sec).length;
                      return `${n} in ${sec}`;
                    }).join(" · ") || "No other published file in this county yet."}
                  </p>
                }
              />
            </div>
          ) : null}
          {tab === "events" ? (
            <ul className="directory">
              {state.stands.filter((stand) => stand.memberId === member.id).map((stand) => {
                const event = state.events.find((item) => item.id === stand.eventId);
                return (
                  <li key={stand.eventId} className="directory-row">
                    <span className="directory-main">
                      <span className="biz-name">{event?.name}</span>
                      <span className="mt-0.5 block text-sm capitalize text-sage">{event && eventPhase(event.dates) === "past" ? "A past engagement" : `Hall ${stand.hall}${stand.stand ? ` · booth ${stand.stand}` : ""}`}</span>
                    </span>
                  </li>
                );
              })}
            </ul>
          ) : null}
        </div>
      </div>
    </div>
  );
}

export default function BusinessPage() {
  return (
    <>
      <a className="skip" href="#main">Skip to main content</a>
      <SiteNav />
      <main id="main" tabIndex={-1} className="outline-none">
        <Suspense fallback={<p className="p-8 text-sm">Opening the business…</p>}>
          <BusinessFile />
        </Suspense>
      </main>
      <SiteFooter />
    </>
  );
}

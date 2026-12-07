"use client";

import Link from "next/link";
import { Suspense, useEffect, useRef, useState } from "react";
import { useSearchParams } from "next/navigation";
import { Tabs } from "@/components/chrome";
import { KenyaMap, type MapPoint } from "@/components/kenya-map";
import { EmptyShell, PageHeader, Pager, PortalSection, RuleCard, ScaleLine, ScoreParts, StatCard } from "@/components/portal";
import { thesisFit } from "@/lib/invest";
import { countyOf } from "@/lib/hearing";
import { monthlyKg, placePath } from "@/lib/read";
import { familyMatches, readyForAsk, scoreBusiness } from "@/lib/match";
import { countyRisk, logisticsFlags } from "@/lib/risk";
import { supplyByCounty } from "@/lib/supply";
import { useSoko } from "@/lib/store";

const PAGE_SIZE = 50;

function logisticsLabel(issue: string) {
  if (issue === "refrigeration") return "cold chain";
  return issue.replaceAll("_", " ");
}

function Discover() {
  const search = useSearchParams();
  const tab = search.get("tab") ?? "browse";
  const county = search.get("county") ?? "";
  const [cert, setCert] = useState("");
  const [page, setPage] = useState(1);
  const { state, user, log, requestIntro } = useSoko();
  const [q, setQ] = useState("");
  const logRef = useRef(log);
  logRef.current = log;
  useEffect(() => {
    if (!q.trim()) return;
    const timer = window.setTimeout(() => logRef.current("search", { q }), 700);
    return () => window.clearTimeout(timer);
  }, [q]);
  useEffect(() => {
    setPage(1);
  }, [q, cert, county]);

  const party = state.counterparties.find((item) => item.id === user?.counterpartyId);
  const published = state.members.filter((member) => member.published && !member.held);
  const certificates = [...new Set(published.flatMap((member) => member.documents.map((document) => document.type)))].sort();
  const rows = published.filter((member) => {
    const text = `${member.name} ${member.sector} ${placePath(member.placeId, state.gazetteer)}`.toLowerCase().includes(q.toLowerCase());
    const inCounty = !county || countyOf(member.placeId, state.gazetteer) === county;
    const hasCert = !cert || member.documents.some((document) => document.type.toLowerCase() === cert.toLowerCase() && document.status === "verified");
    return text && inCounty && hasCert;
  });
  const pageRows = rows.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);
  const activeAsks = state.requirements.filter((item) => item.counterpartyId === party?.id && item.status === "active");
  const topAsk = activeAsks[0];
  const supply = supplyByCounty(published, state.gazetteer, topAsk ? { family: topAsk.productFamily } : undefined);
  const { counties: riskCounties, cells } = countyRisk(state.sections, state.gazetteer, published);
  const flags = logisticsFlags(riskCounties, cells);
  const points: MapPoint[] = state.gazetteer
    .filter((place) => place.level === "county")
    .map((place) => {
      const row = supply.find((item) => item.county === place.id);
      const files = row?.files ?? 0;
      return {
        id: place.id,
        name: place.name,
        speakers: 0,
        members: files,
        kg: row?.kg ?? 0,
        hot: false,
        href: `/market/discover?tab=browse&county=${place.id}`,
        tooltip: files ? undefined : "No published business yet",
      };
    })
    .filter((point) => point.members > 0 || supply.some((row) => row.county === point.id));
  const openings = state.members.filter((member) => member.seekingInvestment);
  const readyCount = topAsk ? published.filter((member) => readyForAsk(member, topAsk).ready).length : 0;
  const filterLabel = [county && "county", cert && "certificate", q && "search"].filter(Boolean).join(", ");

  return (
    <>
      <PageHeader title="The published floor" subtitle={`${party?.org ?? "This desk"} searches published businesses. An introduction goes through the Chamber. The conversation continues off this site.`} />
      <div className="portal-metrics">
        <StatCard label="Published businesses" value={published.length} context={rows.length !== published.length ? `${rows.length} in this search` : undefined} />
        {party?.type === "investor" ? (
          <>
            <StatCard label="Raising now" value={openings.length} tone="gold" href="/market/discover?tab=investment" />
            <StatCard label="Match your thesis" value={party.thesis ? openings.filter((member) => member.seekingInvestment && thesisFit(party.thesis!, member.seekingInvestment, member.sector).met >= 2).length : "—"} detail="Two or more thesis rules met" tone="lime" />
          </>
        ) : (
          <>
            <StatCard label="Your active asks" value={activeAsks.length} tone="gold" href="/market/requirements" />
            <StatCard label="Ready for your ask" value={topAsk ? readyCount : "—"} context={topAsk ? `${topAsk.productFamily[0].toUpperCase()}${topAsk.productFamily.slice(1)}` : undefined} tone="lime" />
          </>
        )}
        <StatCard label="Introductions" value={state.introRequests.filter((item) => item.counterpartyId === party?.id).length} href="/market/introductions" />
      </div>
      <Tabs current={tab} tabs={[{ id: "browse", label: "Browse" }, { id: "map", label: "Map" }, ...(party?.type === "investor" ? [{ id: "investment", label: "Investment openings" }] : [])]} />
      {tab === "browse" ? (
        <>
          <div className="discover-toolbar">
            <input className="find discover-search" type="search" aria-label="Search businesses" value={q} placeholder="Search honey, nuts, fish, a county…" onChange={(event) => setQ(event.target.value)} />
            <select className="find w-auto" aria-label="Certificate" value={cert} onChange={(event) => setCert(event.target.value)}>
              <option value="">Any certificate</option>
              {certificates.map((name) => <option key={name} value={name}>{name} verified</option>)}
            </select>
            {county ? <Link className="btn-pill btn-pill--ghost btn-pill--sm" href="/market/discover?tab=browse">Clear {state.gazetteer.find((item) => item.id === county)?.name ?? county}</Link> : null}
          </div>
          <div className="discover-layout">
            <div className="min-w-0">
              <ScaleLine showing={`${pageRows.length ? (page - 1) * PAGE_SIZE + 1 : 0}–${(page - 1) * PAGE_SIZE + pageRows.length}`} total={rows.length} filters={filterLabel || undefined} />
              {rows.length === 0 ? (
                <EmptyShell
                  structure={<div className="directory-row"><span className="biz-name">—</span></div>}
                  next="Drop a filter or widen the county."
                  context={`${published.length} published nationally · ${supply.length} counties with supply`}
                  closest={cert ? `Without certificate: ${published.filter((member) => member.documents.some((document) => document.status === "verified")).length} with any verified doc` : undefined}
                />
              ) : (
                <div className="biz-grid">
                  {pageRows.map((member) => {
                    const fit = topAsk ? scoreBusiness(member, topAsk) : null;
                    const chips = member.documents.filter((document) => document.status === "verified").map((document) => document.type);
                    const kg = monthlyKg(member);
                    return (
                      <Link key={member.id} className="directory-row" href={`/market/business/${member.id}`} onClick={() => log("view_business", { memberId: member.id })}>
                        <span className="directory-main">
                          <span className="biz-name">{member.name}</span>
                          <span className="mt-0.5 block text-sm text-muted">
                            <span className="capitalize">{member.sector}</span> · {placePath(member.placeId, state.gazetteer)}{kg ? ` · ${kg.toLocaleString("en-GB")} kg a month` : ""}
                          </span>
                          {chips.length ? <span className="mt-1.5 flex flex-wrap gap-1">{chips.map((type) => <span key={type} className="chip text-xs" style={{ background: "#D3F36B" }}>{type}</span>)}</span> : null}
                          {topAsk ? (
                            fit && fit.score > 0 && familyMatches(member, topAsk.productFamily) ? (
                              <span className="mt-2 block"><ScoreParts parts={fit.parts} score={fit.score} /></span>
                            ) : (
                              <span className="mt-1.5 block text-xs text-muted">Not in your ask’s product family</span>
                            )
                          ) : null}
                        </span>
                      </Link>
                    );
                  })}
                </div>
              )}
              <Pager page={page} pageSize={PAGE_SIZE} total={rows.length} onPage={setPage} />
            </div>
            <PortalSection title="Published volume by sector" desc="Follows the search, the county and the certificate.">
              <div className="table-wrap">
                <table className="obj-table">
                  <thead><tr><th>Sector</th><th className="num">Businesses</th><th className="num">kg / month</th></tr></thead>
                  <tbody>
                    {[...new Set(rows.map((member) => member.sector))].sort().map((sector) => {
                      const group = rows.filter((member) => member.sector === sector);
                      const kg = group.reduce((sum, member) => sum + monthlyKg(member), 0);
                      return (
                        <tr key={sector}>
                          <td className="capitalize">{sector}</td>
                          <td className="num">{group.length}</td>
                          <td className="num">{kg ? kg.toLocaleString("en-GB") : "—"}</td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </PortalSection>
          </div>
        </>
      ) : null}
      {tab === "map" ? (
        <>
          <PortalSection title="Supply by county" desc={topAsk ? `Published ${topAsk.productFamily} volume by county. Click a county to browse it.` : "Published volume by county. Click a county to browse it."}>
            <KenyaMap mode="supply" points={points.map((point) => ({ ...point, members: point.members, kg: point.kg ?? 0 }))} />
          </PortalSection>
          {flags.length ? (
            <PortalSection title="Logistics notes" desc="What the Chamber has on file about getting goods out of a county.">
              {flags.slice(0, 5).map((row) => {
                const name = state.gazetteer.find((item) => item.id === row.county)?.name ?? row.county;
                return (
                  <div key={row.county} className="desk-row">
                    <strong>{name}</strong>
                    <span className="text-sm text-muted first-letter:uppercase">{row.issues.map(logisticsLabel).join(", ")}</span>
                  </div>
                );
              })}
              {flags.length > 5 ? <p className="pad-note">{flags.length - 5} more counties with a logistics note on file.</p> : null}
            </PortalSection>
          ) : null}
        </>
      ) : null}
      {tab === "investment" ? (
        <PortalSection title="Investment openings" desc="Businesses raising, checked against your thesis.">
          {openings.map((member) => (
            <InvestmentRow key={member.id} name={member.name} href={`/market/business/${member.id}`} detail={[member.seekingInvestment?.instrument, member.seekingInvestment?.band, member.seekingInvestment?.useOfFunds].filter(Boolean).join(" · ")} fit={party?.thesis && member.seekingInvestment ? thesisFit(party.thesis, member.seekingInvestment, member.sector) : null} onAsk={user?.counterpartyId ? () => requestIntro({ counterpartyId: user.counterpartyId ?? "", memberIds: [member.id], purpose: "invest", message: "Investment introduction for " + member.name }) : undefined} />
          ))}
          {openings.length === 0 ? <p className="pad-note">No business is raising at the moment.</p> : null}
        </PortalSection>
      ) : null}
    </>
  );
}

function InvestmentRow({ name, href, detail, fit, onAsk }: { name: string; href: string; detail: string; fit: { met: number; rules: { label: string; met: boolean; detail: string }[]; gap?: string } | null; onAsk?: () => void }) {
  return (
    <article className="intro-card">
      <div className="intro-card__head">
        <div>
          <h3><Link href={href}>{name}</Link></h3>
          <p className="meta first-letter:uppercase">{detail}</p>
        </div>
        {onAsk ? <button className="btn-pill btn-pill--sm" type="button" onClick={onAsk}>Ask the Chamber to introduce</button> : null}
      </div>
      {fit ? <div className="mt-3"><RuleCard title={`${fit.met} of 3 thesis rules met`} rules={fit.rules} /></div> : null}
      {fit?.gap ? <p className="intro-card__note">{fit.gap}</p> : null}
    </article>
  );
}

export default function DiscoverPage() {
  return <Suspense><Discover /></Suspense>;
}
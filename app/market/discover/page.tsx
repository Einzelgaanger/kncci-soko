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
    <div>
      <PageHeader title="The published floor" subtitle={`${party?.org ?? "This desk"} searches published businesses. An introduction goes through the Chamber. The conversation continues off this site.`} />
      <div className="portal-metrics">
        <StatCard label="Published businesses" value={published.length} context={rows.length !== published.length ? `${rows.length} in this search` : undefined} />
        <StatCard label="Your active asks" value={activeAsks.length} tone="gold" href="/market/requirements" />
        <StatCard label="Ready for your ask" value={topAsk ? readyCount : "—"} context={topAsk?.productFamily} tone="lime" />
        <StatCard label="Introductions" value={state.introRequests.filter((item) => item.counterpartyId === party?.id).length} href="/market/introductions" />
      </div>
      <Tabs current={tab} tabs={[{ id: "browse", label: "Browse" }, { id: "map", label: "Map" }, ...(party?.type === "investor" ? [{ id: "investment", label: "Investment openings" }] : [])]} />
      {tab === "browse" ? (
        <div className="mt-4">
          <div className="flex flex-wrap gap-2">
            <input className="w-full max-w-xl px-4 py-3 text-lg" value={q} placeholder="Honey, nuts, fish…" onChange={(event) => setQ(event.target.value)} />
            <select className="find" aria-label="Certificate" value={cert} onChange={(event) => setCert(event.target.value)}>
              <option value="">Any certificate</option>
              {certificates.map((name) => <option key={name} value={name}>{name}</option>)}
            </select>
            {county ? <Link className="btn-pill btn-pill--ghost btn-pill--sm" href="/market/discover?tab=browse">Clear {state.gazetteer.find((item) => item.id === county)?.name ?? county}</Link> : null}
          </div>
          <PortalSection title="Published volume by sector" desc="The table follows the search, the county and the certificate.">
            <div className="table-wrap">
              <table className="obj-table">
                <thead><tr><th>Sector</th><th>Businesses</th><th>kg / month</th></tr></thead>
                <tbody>
                  {[...new Set(rows.map((member) => member.sector))].sort().map((sector) => {
                    const group = rows.filter((member) => member.sector === sector);
                    return (
                      <tr key={sector}>
                        <td className="capitalize">{sector}</td>
                        <td className="num">{group.length}</td>
                        <td className="num">{group.reduce((sum, member) => sum + monthlyKg(member), 0).toLocaleString("en-GB")}</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </PortalSection>
          <ScaleLine showing={`${pageRows.length ? (page - 1) * PAGE_SIZE + 1 : 0}–${(page - 1) * PAGE_SIZE + pageRows.length}`} total={rows.length} filters={filterLabel || undefined} />
          {rows.length === 0 ? (
            <EmptyShell
              structure={<div className="directory-row"><span className="biz-name">—</span></div>}
              next="Drop a filter or widen the county."
              context={`${published.length} published nationally · ${supply.length} counties with supply`}
              closest={cert ? `Without certificate: ${published.filter((member) => member.documents.some((document) => document.status === "verified")).length} with any verified doc` : undefined}
            />
          ) : (
            <div className="directory max-w-3xl">
              {pageRows.map((member) => {
                const fit = topAsk ? scoreBusiness(member, topAsk) : null;
                const chips = member.documents.filter((document) => document.status === "verified").map((document) => document.type);
                return (
                  <Link key={member.id} className="directory-row" href={`/market/business/${member.id}`} onClick={() => log("view_business", { memberId: member.id })}>
                    <span className="directory-main">
                      <span className="biz-name">{member.name}</span>
                      <span className="mt-0.5 block text-sm capitalize text-muted">{member.sector} · {placePath(member.placeId, state.gazetteer)} · {monthlyKg(member).toLocaleString("en-GB")} kg</span>
                      <span className="mt-1 flex flex-wrap gap-1">{chips.map((type) => <span key={type} className="chip text-xs" style={{ background: "#D3F36B" }}>{type}</span>)}</span>
                      {topAsk ? (
                        fit && fit.score > 0 && familyMatches(member, topAsk.productFamily) ? (
                          <span className="mt-2 block max-w-md"><ScoreParts parts={fit.parts} score={fit.score} /></span>
                        ) : (
                          <span className="mt-1 block text-sm text-muted">Different product family</span>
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
      ) : null}
      {tab === "map" ? (
        <div className="mt-4">
          <KenyaMap mode="supply" points={points.map((point) => ({ ...point, members: point.members, kg: point.kg ?? 0 }))} />
          {flags.length ? (
            <ul className="mt-4 space-y-2 text-sm">
              {flags.slice(0, 3).map((row) => {
                const name = state.gazetteer.find((item) => item.id === row.county)?.name ?? row.county;
                return (
                  <li key={row.county}>
                    <strong>{name}</strong>
                    {" · "}
                    {row.issues.map((issue) => `Chamber note: ${logisticsLabel(issue)}`).join(" · ")}
                  </li>
                );
              })}
            </ul>
          ) : null}
          {flags.length > 3 ? <p className="text-sm text-muted">{flags.length - 3} more counties with a logistics note on file.</p> : null}
        </div>
      ) : null}
      {tab === "investment" ? (
        <ul className="mt-4 space-y-3">
          {openings.map((member) => (
            <InvestmentRow key={member.id} name={member.name} href={`/market/business/${member.id}`} detail={[member.seekingInvestment?.instrument, member.seekingInvestment?.band, member.seekingInvestment?.useOfFunds].filter(Boolean).join(" · ")} fit={party?.thesis && member.seekingInvestment ? thesisFit(party.thesis, member.seekingInvestment, member.sector) : null} onAsk={user?.counterpartyId ? () => requestIntro({ counterpartyId: user.counterpartyId ?? "", memberIds: [member.id], purpose: "invest", message: "Investment introduction for " + member.name }) : undefined} />
          ))}
        </ul>
      ) : null}
    </div>
  );
}

function InvestmentRow({ name, href, detail, fit, onAsk }: { name: string; href: string; detail: string; fit: { met: number; rules: { label: string; met: boolean; detail: string }[]; gap?: string } | null; onAsk?: () => void }) {
  return (
    <li>
      <Link href={href} className="font-bold">{name}</Link>
      <span className="block text-sm">{detail}</span>
      {fit ? <RuleCard title={fit.met + " of 3 thesis rules"} rules={fit.rules} /> : null}
      {fit?.gap ? <p className="text-sm">{fit.gap}</p> : null}
      {onAsk ? <button className="btn-pill btn-pill--sm" style={{ marginTop: "0.45rem" }} type="button" onClick={onAsk}>Ask the Chamber to introduce</button> : null}
    </li>
  );
}

export default function DiscoverPage() {
  return <Suspense><Discover /></Suspense>;
}
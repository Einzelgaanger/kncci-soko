"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { FilterBar, PageHeader, Pager, PortalSection, ScaleLine, StatCard } from "@/components/portal";
import { countyOf } from "@/lib/hearing";
import { useMembersPage } from "@/lib/floor/hooks";
import { monthlyVolume, readinessStage, readyForAsk } from "@/lib/match";
import { monthlyKg, placePath, stageLabel, verifiedDocs } from "@/lib/read";
import { useSoko } from "@/lib/store";

const PAGE_SIZE = 50;

export default function MembersPage() {
  const { state, user } = useSoko();
  const [q, setQ] = useState("");
  const [county, setCounty] = useState("");
  const [sector, setSector] = useState("");
  const [stage, setStage] = useState<"" | 0 | 1 | 2>("");
  const [page, setPage] = useState(1);

  const query = useMemo(
    () => ({
      q: q.trim() || undefined,
      county: county || undefined,
      sector: sector || undefined,
      stage,
      page,
      pageSize: PAGE_SIZE,
    }),
    [q, county, sector, stage, page],
  );
  const list = useMembersPage(query);

  const published = state.members.filter((member) => member.published && !member.held);
  const held = state.members.filter((member) => member.held).length;
  const unpublished = state.members.filter((member) => !member.published && !member.held).length;
  const activeReqs = state.requirements.filter((item) => item.status === "active");
  const stage2 = published.filter((member) => readinessStage(member) === 2).length;
  const readyLive = published.filter((member) => activeReqs.some((ask) => readyForAsk(member, ask).ready)).length;
  const heardIds = new Set(state.sections.map((section) => section.speakerId));
  const notHeard = published.filter((member) => !heardIds.has(member.id));
  const notHeardCounties = new Set(notHeard.map((member) => countyOf(member.placeId, state.gazetteer))).size;
  const mentoring = state.members.filter((member) => member.kncciFlag === "mentoring_route").length;
  const mentorIntros = state.introRequests.filter(
    (intro) =>
      intro.status !== "closed" &&
      intro.memberIds.some((id) => state.members.find((m) => m.id === id)?.kncciFlag === "mentoring_route"),
  ).length;
  const checksOpen =
    state.disagreements.filter((row) => row.status === "open").length +
    state.sections.filter((item) => item.type === "fact" && typeof item.fact?.value === "number").length;

  const stages = [0, 1, 2] as const;
  const sectors = [...new Set(published.map((member) => member.sector))]
    .sort((a, b) => published.filter((m) => m.sector === b).length - published.filter((m) => m.sector === a).length);
  const counties = state.gazetteer.filter((place) => place.level === "county").sort((a, b) => a.name.localeCompare(b.name));
  const speech = (id: string) => state.sections.filter((section) => section.speakerId === id).length;

  const filterParts = [
    q.trim() ? `search “${q.trim()}”` : null,
    county ? counties.find((c) => c.id === county)?.name ?? county : null,
    sector || null,
    stage !== "" ? `stage ${stage}` : null,
  ].filter(Boolean) as string[];

  function applySectorStage(nextSector: string, nextStage: 0 | 1 | 2) {
    setSector(nextSector);
    setStage(nextStage);
    setPage(1);
  }

  return (
    <>
      <PageHeader title="Member registry" subtitle="Every business file, with readiness, volume, documents, and how many speech sections sit behind the name." />
      <div className="portal-metrics">
        <StatCard
          label="Published"
          value={published.length}
          context={`${unpublished} unpublished · ${held} held · ${state.members.length} on file`}
        />
        <StatCard
          label="Stage 2"
          value={stage2}
          context={`${published.length ? Math.round((100 * stage2) / published.length) : 0}% of published · ${readyLive} ready for a live ask`}
          tone="lime"
        />
        <StatCard label="Not heard" value={notHeard.length} context={`published files with no recording · ${notHeardCounties} counties`} tone="gold" />
        <StatCard label="Mentoring route" value={mentoring} context={`${mentorIntros} mentor introduction${mentorIntros === 1 ? "" : "s"} open`} tone="gold" />
        <StatCard label="Checks open" value={checksOpen} context="disagreements and volume checks" tone="red" href="/kncci/verification" />
      </div>
      <PortalSection title="Stage by sector" desc="Published businesses only. Click a count to filter the list below.">
        <div className="table-wrap">
          <table className="obj-table">
            <thead>
              <tr>
                <th>Sector</th>
                {stages.map((s) => (
                  <th key={s}>Stage {s}</th>
                ))}
                <th>kg / month</th>
              </tr>
            </thead>
            <tbody>
              {sectors.map((sec) => {
                const group = published.filter((member) => member.sector === sec);
                const peak = Math.max(1, ...stages.map((s) => group.filter((member) => readinessStage(member) === s).length));
                const kg = group.reduce((sum, member) => sum + monthlyKg(member), 0);
                return (
                  <tr key={sec}>
                    <td className="capitalize">{sec}</td>
                    {stages.map((s) => {
                      const n = group.filter((member) => readinessStage(member) === s).length;
                      return (
                        <td key={s} className="num">
                          <button type="button" className="underline tabular-nums" onClick={() => applySectorStage(sec, s)}>
                            {n}
                          </button>
                          <span className="meter-track mt-1 block h-1 max-w-[4rem]" aria-hidden>
                            <span className="meter-fill block h-full" style={{ width: `${Math.round((n / peak) * 100)}%`, background: "#0E1F1A" }} />
                          </span>
                        </td>
                      );
                    })}
                    <td className="num">{kg.toLocaleString("en-GB")}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </PortalSection>
      <PortalSection title="Files" desc="Fifty files per page. County officers see speech counts inside their county only.">
        <FilterBar>
          <label className="text-sm">
            Search
            <input
              className="find mt-1 block min-w-[12rem]"
              value={q}
              placeholder="Honey, Machakos, savanna-gold…"
              onChange={(event) => {
                setQ(event.target.value);
                setPage(1);
              }}
            />
          </label>
          <label className="text-sm">
            County
            <select
              className="mt-1 block border border-line p-2"
              value={county}
              onChange={(event) => {
                setCounty(event.target.value);
                setPage(1);
              }}
            >
              <option value="">All counties</option>
              {counties.map((place) => (
                <option key={place.id} value={place.id}>
                  {place.name}
                </option>
              ))}
            </select>
          </label>
          <label className="text-sm">
            Sector
            <select
              className="mt-1 block border border-line p-2 capitalize"
              value={sector}
              onChange={(event) => {
                setSector(event.target.value);
                setPage(1);
              }}
            >
              <option value="">All sectors</option>
              {sectors.map((sec) => (
                <option key={sec} value={sec}>
                  {sec}
                </option>
              ))}
            </select>
          </label>
          <label className="text-sm">
            Stage
            <select
              className="mt-1 block border border-line p-2"
              value={stage === "" ? "" : String(stage)}
              onChange={(event) => {
                const v = event.target.value;
                setStage(v === "" ? "" : (Number(v) as 0 | 1 | 2));
                setPage(1);
              }}
            >
              <option value="">All stages</option>
              <option value="0">Stage 0</option>
              <option value="1">Stage 1</option>
              <option value="2">Stage 2</option>
            </select>
          </label>
        </FilterBar>
        <ScaleLine showing={`${list.rows.length} files`} total={list.total} filters={filterParts.length ? filterParts.join(" · ") : undefined} />
        <div className="table-wrap">
          <table className="obj-table">
            <thead>
              <tr>
                <th>Business</th>
                <th>Sector</th>
                <th>Place</th>
                <th>kg</th>
                <th>Docs</th>
                <th>Stage</th>
                <th>Speech</th>
                <th>File</th>
              </tr>
            </thead>
            <tbody>
              {list.rows.map((member) => (
                <tr key={member.id}>
                  <td>
                    <Link href={`/kncci/members/${member.id}`}>{member.name}</Link>
                    {member.published ? "" : " · unpublished"}
                  </td>
                  <td className="capitalize">{member.sector}</td>
                  <td>{placePath(member.placeId, state.gazetteer)}</td>
                  <td className="num">{monthlyVolume(member).toLocaleString("en-GB")}</td>
                  <td className="num">{verifiedDocs(member)}/{member.documents.length}</td>
                  <td>{stageLabel(member)}</td>
                  <td className="num">
                    {user?.role === "kncci_county" && countyOf(member.placeId, state.gazetteer) !== user.county
                      ? "—"
                      : speech(member.id)}
                  </td>
                  <td className="mono">{member.id}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <Pager page={list.page} pageSize={list.pageSize} total={list.total} onPage={setPage} />
      </PortalSection>
    </>
  );
}
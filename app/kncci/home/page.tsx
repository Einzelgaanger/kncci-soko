"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { StatusChip } from "@/components/chrome";
import { KenyaMap, type MapPoint } from "@/components/kenya-map";
import { EmptyShell, Funnel, PageHeader, PortalSection, RuleCard, StatCard, WaitingOn } from "@/components/portal";
import { MeterRow } from "@/components/viz/matrix";
import { partyNameFor, viewerOf, waitingOn } from "@/lib/access";
import { corpusShape, issueIndex, placeReadings } from "@/lib/atlas";
import { askedVerifiedByNone, expiringWithin } from "@/lib/docs";
import { countyOf } from "@/lib/hearing";
import { pipelineStats } from "@/lib/intro";
import { countyRisk, formatShare, RISK_LABELS, type RiskBand } from "@/lib/risk";
import { demandSupply } from "@/lib/supply";
import { useSoko } from "@/lib/store";
import type { IntroStatus } from "@/lib/types";
import { ISSUE_HUE } from "@/components/chrome";

const PIPE: IntroStatus[] = ["requested", "reviewing", "awaiting_member", "introduced", "continuing", "closed"];

function pretty(value: string) {
  const text = value.replaceAll("_", " ");
  return text.charAt(0).toUpperCase() + text.slice(1);
}

export default function KncciHome() {
  const { state, user } = useSoko();
  const chapter = state.gazetteer.find((place) => place.id === user?.county)?.name;
  const deskTitle = user?.role === "kncci_county" ? `${chapter ?? "County"} chapter` : "National secretariat";
  const published = state.members.filter((member) => member.published && !member.held);
  const waiting = state.introRequests.filter((item) => item.status === "requested" || item.status === "reviewing" || item.status === "awaiting_member");
  const chamberWaiting = state.introRequests.filter((item) => waitingOn(item).owner === "chamber");
  const open = state.disagreements.filter((item) => item.status === "open");
  const low = state.sections.filter((item) => item.confidence < 0.9);
  const shape = useMemo(() => corpusShape(state.sections), [state.sections]);
  const issues = useMemo(() => issueIndex(state.sections).slice(0, 8), [state.sections]);
  const places = useMemo(() => placeReadings(state.sections, state.gazetteer).filter((row) => row.placeProblem), [state.sections, state.gazetteer]);
  const pipe = useMemo(() => pipelineStats(state.introRequests), [state.introRequests]);
  const demand = useMemo(() => demandSupply(state.requirements, state.members), [state.requirements, state.members]);
  const expiring = useMemo(() => expiringWithin(state.members, 90), [state.members]);
  const blockedCerts = useMemo(() => askedVerifiedByNone(state.requirements, state.members), [state.requirements, state.members]);
  const [issueFilter, setIssueFilter] = useState("");
  const [industryFilter, setIndustryFilter] = useState("");
  const [bandFilter, setBandFilter] = useState<RiskBand | null>(null);
  const [layer, setLayer] = useState<"risk" | "supply" | "heard">("risk");

  const risk = useMemo(
    () =>
      countyRisk(state.sections, state.gazetteer, state.members, {
        issue: issueFilter || undefined,
        industry: industryFilter || undefined,
        viewerCounty: user?.role === "kncci_county" ? user.county : undefined,
      }),
    [state.sections, state.gazetteer, state.members, issueFilter, industryFilter, user],
  );

  const overall = useMemo(
    () =>
      countyRisk(state.sections, state.gazetteer, state.members, {
        viewerCounty: user?.role === "kncci_county" ? user.county : undefined,
      }),
    [state.sections, state.gazetteer, state.members, user],
  );

  const nameOf = (id: string) => state.members.find((member) => member.id === id)?.name ?? id;
  const viewer = viewerOf(user);
  const partyOf = (id: string) => {
    const party = state.counterparties.find((item) => item.id === id);
    return party ? partyNameFor(viewer, party, state) : id;
  };
  const inThisCounty = (memberId: string) => {
    const member = state.members.find((item) => item.id === memberId);
    return !!member && !!user?.county && countyOf(member.placeId, state.gazetteer) === user.county;
  };

  const volumeBySector = new Map<string, number>();
  published.forEach((member) => {
    const kg = member.products.reduce((sum, product) => sum + (product.monthlyVolume ?? 0), 0);
    volumeBySector.set(member.sector, (volumeBySector.get(member.sector) ?? 0) + kg);
  });
  const sectors = [...volumeBySector.entries()].sort((a, b) => b[1] - a[1]);
  const peak = Math.max(1, ...sectors.map(([, kg]) => kg));

  const points: MapPoint[] = risk.counties
    .filter((row) => !row.emptyFloor || row.published > 0 || row.speakersHeard > 0)
    .map((row) => ({
      id: row.countyId,
      name: row.countyName,
      speakers: row.speakersHeard,
      members: row.published,
      hot: row.band === "place",
      band: row.band,
      emptyFloor: row.emptyFloor,
      masked: row.masked,
      topIssue: row.topIssue,
      readingN: row.reading.n,
      readingNTotal: row.reading.N,
      kg: supplyKgFor(row.countyId),
      href: `/kncci/hearing?tab=place&county=${row.countyId}`,
    }));

  function supplyKgFor(countyId: string) {
    return published
      .filter((member) => countyOf(member.placeId, state.gazetteer) === countyId)
      .reduce((sum, member) => sum + member.products.reduce((inner, product) => inner + (product.monthlyVolume ?? 0), 0), 0);
  }

  const placeBandCount = overall.bandCounts.place ?? 0;
  const asks = state.requirements.filter((item) => item.status === "active");
  const asksServed = demand.reduce((sum, row) => sum + row.strictMet, 0);
  const asksTotal = demand.reduce((sum, row) => sum + row.asks, 0);
  const toReview = low.length + open.length;
  const oldestChamber = chamberWaiting.length
    ? Math.max(
        ...chamberWaiting.map((item) => {
          const at = item.history?.[0]?.at;
          if (!at) return 0;
          return Math.max(0, Math.floor((Date.now() - new Date(at).getTime()) / 86_400_000));
        }),
      )
    : 0;
  const elevated = overall.cells.filter((c) => c.band === "elevated").slice(0, 3);
  const unheardCounties = overall.counties.filter((c) => c.band === "unheard" && !c.emptyFloor && c.published > 0).length;

  const allIssues = [...new Set(state.sections.filter((s) => s.issue).map((s) => s.issue!))].sort();
  const allIndustries = [...new Set(state.sections.map((s) => s.industry))].sort();

  return (
    <>
      <PageHeader
        title={deskTitle}
        subtitle={`As of now · ${shape.speakers} speakers heard · ${shape.sections} sections${user?.role === "kncci_county" ? ` · ${chapter ?? "This county"} in full; other counties stay as counts` : ""}`}
      />
      <div className="portal-metrics">
        <StatCard
          label="Waiting on the Chamber"
          value={chamberWaiting.length}
          context={chamberWaiting.length ? `oldest ${oldestChamber} days · ${pipe.byStatus.requested.overdue + pipe.byStatus.reviewing.overdue} overdue` : "queue clear"}
          tone={chamberWaiting.length ? "gold" : "forest"}
          href="/kncci/introductions?queue=chamber"
        />
        <StatCard
          label="Place problems"
          value={placeBandCount}
          context={places.slice(0, 2).map((p) => `${p.countyName} · ${pretty(p.issue)}`).join(" · ") || "none on the test"}
          tone={placeBandCount ? "gold" : "forest"}
          href="/kncci/hearing?tab=place"
        />
        <StatCard
          label="Live asks served"
          value={`${asksServed}/${asksTotal || asks.length}`}
          context={blockedCerts[0] ? `${blockedCerts.length} certs verified by none · ${blockedCerts[0].certificate}` : `${asks.length} active asks`}
          href="/kncci/counterparties"
        />
        <StatCard
          label="To review"
          value={toReview}
          context={`${low.length} low confidence · ${open.length} disagreements`}
          tone={toReview ? "gold" : "forest"}
          href="/kncci/hearing?tab=review"
        />
        <StatCard
          label="Expiring within 90 days"
          value={expiring.length}
          context={expiring.length ? `${expiring[0].type} on ${nameOf(expiring[0].memberId)}` : "no verified docs nearing expiry"}
          tone={expiring.length ? "gold" : "forest"}
          href="/kncci/verification"
        />
      </div>

      {chamberWaiting.length ? (
        <PortalSection title="Waiting on you" desc="Requests the Chamber has not moved yet.">
          {chamberWaiting.map((item) => (
            <Link key={item.id} href={`/kncci/introductions?id=${item.id}`} className="desk-row">
              <span>
                <strong>
                  {pretty(item.purpose)} request · {partyOf(item.counterpartyId)}
                </strong>
                <span className="stat-detail">
                  {item.memberIds.length} {item.memberIds.length === 1 ? "business" : "businesses"} named
                </span>
              </span>
              <WaitingOn label={waitingOn(item).label} mine />
            </Link>
          ))}
        </PortalSection>
      ) : null}

      <PortalSection title="Counties on the floor" desc="Risk bands reuse the place-test rules. Gold is a place problem. Hatch means not heard yet.">
        <div>
          <KenyaMap
            points={points}
            mode="risk"
            layer={layer}
            layers={["risk", "supply", "heard"]}
            onLayer={(m) => setLayer(m === "naming" || m === "classic" ? "risk" : m)}
            bandCounts={risk.bandCounts}
            bandFilter={bandFilter}
            onBandFilter={setBandFilter}
            issues={allIssues}
            industries={allIndustries}
            issueFilter={issueFilter}
            industryFilter={industryFilter}
            onIssue={setIssueFilter}
            onIndustry={setIndustryFilter}
          />
          <p className="mt-2 text-sm text-muted">Not heard yet: {unheardCounties} counties with published files and no speaker.</p>
        </div>
      </PortalSection>

      <div className="desk-split">
        <PortalSection title="What the floor named" desc="Each bar is speakers who raised the issue, over every speaker heard.">
          {issues.map((row) => {
            const placeCount = overall.cells.filter((c) => c.issue === row.issue && c.band === "place").length;
            const countyCount = overall.cells.filter((c) => c.issue === row.issue && c.reading.n > 0).length;
            return (
              <MeterRow
                key={row.issue}
                label={pretty(row.issue)}
                share={row.share}
                detail={`${row.label} · ${countyCount} ${countyCount === 1 ? "county" : "counties"} · place problem in ${placeCount}`}
                color={ISSUE_HUE[row.issue] ?? "#1A2420"}
                onClick={() => {
                  window.location.href = `/kncci/hearing?tab=place&issue=${row.issue}`;
                }}
              />
            );
          })}
          <p className="mt-3 text-sm font-bold">Strongest readings</p>
          {places.slice(0, 3).map((row) => (
            <Link key={`${row.countyId}-${row.issue}`} href={`/kncci/hearing?tab=place&county=${row.countyId}`} className="desk-row">
              <span>
                {row.countyName} · {pretty(row.issue)}
              </span>
              <strong>{row.label}</strong>
            </Link>
          ))}
          {!places.length ? (
            <EmptyShell
              structure={<p className="text-sm text-muted">Place problems appear here when three rules hold.</p>}
              next={<>Open Hearing Place to review counties closest to the test.</>}
              context={`Closest elevated: ${elevated.map((e) => `${e.countyName} · ${pretty(e.issue)}`).join("; ") || "none yet"}.`}
              closest={
                elevated[0]
                  ? `Still open: ${elevated[0].rules.filter((r) => !r.met).map((r) => r.detail).join("; ")}`
                  : undefined
              }
            />
          ) : null}
        </PortalSection>

        <div style={{ display: "grid", gap: "0.75rem" }}>
          <PortalSection title="Published supply" desc="Monthly volume on the public files, summed by sector.">
            {sectors.map(([sector, kg]) => (
              <div key={sector} className="supply-row">
                <span className="capitalize">{sector}</span>
                <span className="pipe-track" aria-hidden>
                  <span className="pipe-fill" style={{ width: `${Math.round((kg / peak) * 100)}%`, background: "#3b7a4e" }} />
                </span>
                <strong>{kg.toLocaleString("en-GB")} kg</strong>
              </div>
            ))}
          </PortalSection>
          <PortalSection title="Demand against that supply" desc="Active requirements by family, with strict and relaxed coverage.">
            {demand.length === 0 ? (
              <EmptyShell
                structure={<p className="text-sm text-muted">Family · asks · asked kg · published kg · met strictly</p>}
                next={<>Counterparties file requirements from the market desk.</>}
                context={`${published.length} published businesses on the floor.`}
              />
            ) : (
              demand.map((row) => (
                <div key={row.family} className="desk-row">
                  <span>
                    <strong className="capitalize">{row.family}</strong>
                    <span className="stat-detail">
                      {row.asks} {row.asks === 1 ? "ask" : "asks"} · {row.askedKg.toLocaleString("en-GB")} asked · {row.supplyKg.toLocaleString("en-GB")} published · strict {row.strictMet}/{row.asks} · relaxed {row.relaxedMet}/{row.asks}
                      {row.topBlocker ? ` · ${row.topBlocker.certificate} verified on ${row.topBlocker.verifiedHolders}` : ""}
                    </span>
                  </span>
                </div>
              ))
            )}
          </PortalSection>
        </div>
      </div>

      <div className="desk-split">
        <PortalSection title="Introductions" desc="A name opens only after both sides accept.">
          <Funnel
            segments={PIPE.map((status) => ({
              id: status,
              label: pretty(status),
              count: pipe.byStatus[status].count,
              medianDays: pipe.byStatus[status].medianDays,
              overdue: pipe.byStatus[status].overdue,
            }))}
          />
          <p className="mt-2 text-sm text-muted">
            Waiting on Chamber {pipe.waitingOn.chamber} · members {pipe.waitingOn.members} · source assistant {pipe.bySource.assistant}
          </p>
          {waiting.length === 0 ? (
            <EmptyShell
              structure={<Funnel segments={PIPE.map((status) => ({ id: status, label: pretty(status), count: 0 }))} />}
              next={
                <>
                  A buyer asks from the Assistant. <Link className="underline" href="/kncci/counterparties">Open counterparties</Link>.
                </>
              }
              context={`${asks.length} active asks on the floor · ${published.length} published businesses.`}
            />
          ) : (
            waiting.map((item) => (
              <Link key={item.id} href={`/kncci/introductions?id=${item.id}`} className="desk-row">
                <span>
                  {user?.role === "kncci_county" && !item.memberIds.some(inThisCounty) ? (
                    <strong>
                      {item.purpose} · {item.memberIds.length} {item.memberIds.length === 1 ? "business" : "businesses"}
                    </strong>
                  ) : (
                    <>
                      <strong>{partyOf(item.counterpartyId)}</strong>
                      <span className="stat-detail">{item.memberIds.map(nameOf).join(", ")}</span>
                    </>
                  )}
                </span>
                <StatusChip status={item.status} />
              </Link>
            ))
          )}
        </PortalSection>
        <PortalSection title="Place problems" desc="The place test is met. Open the hearing to see the speakers.">
          {places.length === 0 ? (
            <EmptyShell
              structure={<p className="text-sm">Rule cards for county · issue · share · industries</p>}
              next={<>Hearing Place lists counties closest to the three rules.</>}
              context={`${overall.bandCounts.elevated ?? 0} elevated · ${overall.bandCounts.mild ?? 0} mild · ${overall.bandCounts.watch ?? 0} watch`}
              closest={
                elevated[0]
                  ? `Closest: ${elevated[0].countyName} · ${pretty(elevated[0].issue)} · ${formatShare(elevated[0].reading.n, elevated[0].reading.N).text}. Still open: ${elevated[0].rules.filter((r) => !r.met).map((r) => r.detail).join("; ")}`
                  : undefined
              }
            />
          ) : (
            places.slice(0, 6).map((row) => {
              const cell = overall.cells.find((c) => c.countyId === row.countyId && c.issue === row.issue);
              return (
                <RuleCard
                  key={`${row.countyId}-${row.issue}`}
                  title={`${row.countyName} · ${pretty(row.issue)}${cell ? ` · ${RISK_LABELS[cell.band].place}` : ""}`}
                  rules={row.rules.map((rule) => ({ label: rule.label, met: rule.pass, detail: rule.detail }))}
                  href={`/kncci/hearing?tab=place&county=${row.countyId}`}
                  action="Open hearing"
                />
              );
            })
          )}
          {elevated.length ? (
            <>
              <p className="mt-3 text-sm font-bold">Closest to the test</p>
              {elevated.map((row) => (
                <p key={`${row.countyId}-${row.issue}`} className="text-sm">
                  {row.countyName} · {pretty(row.issue)} · {formatShare(row.reading.n, row.reading.N).text}. Open:{" "}
                  {row.rules.filter((r) => !r.met).map((r) => r.detail).join("; ")}
                </p>
              ))}
            </>
          ) : null}
        </PortalSection>
      </div>
    </>
  );
}

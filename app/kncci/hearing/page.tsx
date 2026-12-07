"use client";

import { Suspense, useEffect, useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import { SpanPlayer, Tabs } from "@/components/chrome";
import { MemberEvidence } from "@/components/evidence";
import { KenyaMap, type MapPoint } from "@/components/kenya-map";
import { EmptyShell, Funnel, PageHeader, RuleCard } from "@/components/portal";
import { CorpusStrip, Matrix } from "@/components/viz/matrix";
import { MARKET_NAMES } from "@/lib/read";
import { ShareText } from "@/components/viz/band-legend";
import { corpusShape, industryRows, localityRows, marketRows, placeReadings } from "@/lib/atlas";
import { partyNameFor, viewerOf } from "@/lib/access";
import { assembleBriefing, marketCallouts } from "@/lib/briefing";
import { CODEBOOK } from "@/lib/codebook";
import { countyOf, inCounty, speakers } from "@/lib/hearing";
import { rankFor } from "@/lib/match";
import { countyRisk, formatShare, industryReadings, RISK_LABELS, type RiskBand } from "@/lib/risk";
import { useSoko } from "@/lib/store";

const TABS = [
  { id: "place", label: "Place" },
  { id: "industry", label: "Industry" },
  { id: "market", label: "Market" },
  { id: "review", label: "Sections and review" },
  { id: "beside-demand", label: "Beside demand" },
  { id: "briefing", label: "Briefing" },
];

function pretty(value: string) {
  const text = value.replaceAll("_", " ");
  return text.charAt(0).toUpperCase() + text.slice(1);
}

function Hearing() {
  const search = useSearchParams();
  const asked = search.get("tab") ?? "place";
  const tab =
    asked === "map"
      ? "place"
      : asked === "sections" || asked === "disagreements" || asked === "relations"
        ? "review"
        : asked === "movement"
          ? "briefing"
          : asked;
  const countyParam = search.get("county");
  const { state, user, saveBriefing, publishBriefing, resolveDisagreement, correctSection, openVolumeCheck } = useSoko();
  const viewer = viewerOf(user);
  const [county, setCounty] = useState(countyParam ?? "baringo");
  useEffect(() => {
    if (countyParam) setCounty(countyParam);
  }, [countyParam]);
  const [industry, setIndustry] = useState("honey");
  const [market, setMarket] = useState("europe");
  const [issueFilter, setIssueFilter] = useState(search.get("issue") ?? "");
  const [industryFilter, setIndustryFilter] = useState(search.get("industry") ?? "");
  const [bandFilter, setBandFilter] = useState<RiskBand | null>(null);
  const [layer, setLayer] = useState<"risk" | "supply" | "heard">("risk");
  const [span, setSpan] = useState<string | null>(null);
  const [reqId, setReqId] = useState(state.requirements.find((r) => r.status === "active")?.id ?? "");
  const section = state.sections.find((item) => item.id === span);
  const countyName = state.gazetteer.find((place) => place.id === county)?.name ?? county;
  const shape = useMemo(() => corpusShape(state.sections), [state.sections]);
  const issues = useMemo(
    () => [...new Set(state.sections.filter((s) => s.issue).map((s) => s.issue!))].sort(),
    [state.sections],
  );
  const industries = useMemo(() => [...new Set(state.sections.map((s) => s.industry))].sort(), [state.sections]);
  const risk = useMemo(
    () =>
      countyRisk(state.sections, state.gazetteer, state.members, {
        issue: issueFilter || undefined,
        industry: industryFilter || undefined,
        viewerCounty: user?.role === "kncci_county" ? user.county : undefined,
      }),
    [state.sections, state.gazetteer, state.members, issueFilter, industryFilter, user],
  );
  const readings = useMemo(() => placeReadings(state.sections, state.gazetteer), [state.sections, state.gazetteer]);
  const here = readings.filter((row) => row.countyId === county);
  const localities = useMemo(
    () => localityRows(state.sections, state.gazetteer, county, issues),
    [state.sections, state.gazetteer, county, issues],
  );
  const industryMatrix = useMemo(() => industryRows(state.sections, issues), [state.sections, issues]);
  const marketMatrix = useMemo(() => marketRows(state.sections, issues), [state.sections, issues]);
  const industryBanded = useMemo(
    () => industryReadings(state.sections, state.gazetteer),
    [state.sections, state.gazetteer],
  );
  const callouts = useMemo(() => marketCallouts(state), [state]);
  const drafted = useMemo(
    () => assembleBriefing(state, { county: tab === "briefing" ? undefined : undefined, industry: industryFilter || undefined }),
    [state, industryFilter, tab],
  );

  function nameOf(id: string) {
    const member = state.members.find((item) => item.id === id);
    const home = member ? countyOf(member.placeId, state.gazetteer) : "";
    if (user?.role === "kncci_county" && home !== user.county) return "a speaker in another county";
    return member?.name ?? id;
  }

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
      selected: row.countyId === county,
      href: `/kncci/hearing?tab=place&county=${row.countyId}`,
      tooltip: row.masked
        ? `${row.countyName} — Too few heard to show`
        : row.emptyFloor
          ? `${row.countyName} — No members on the floor`
          : row.band === "unheard"
            ? `${row.countyName} — Not heard yet. ${row.published} published.`
            : `${row.countyName} — ${RISK_LABELS[row.band].place}${row.topIssue ? `: ${pretty(row.topIssue)}` : ""}. ${formatShare(row.reading.n, row.reading.N).text}${row.industries.length ? `, across ${row.industries.join(", ")}` : ""}.`,
    }));

  const heardHere = new Set(
    state.sections.filter((item) => inCounty(item, county, state.gazetteer)).map((item) => item.speakerId),
  );
  const notHeard = state.members.filter(
    (member) => member.published && countyOf(member.placeId, state.gazetteer) === county && !heardHere.has(member.id),
  );
  const low = state.sections.filter((item) => item.confidence < 0.9);
  const quoteHeld = !!section && user?.role === "kncci_county" && countyOf(section.placeId, state.gazetteer) !== user.county;
  const selectedIndustryReading = industryBanded.filter((row) => row.industry === industry);

  return (
    <>
      <PageHeader
        title="What members said"
        subtitle={`${shape.speakers} speakers heard · ${shape.sections} sections. Shares are of members heard, not of all members. One complaint counts once per speaker.`}
      />
      {user?.role === "kncci_county" ? (
        <p className="mb-2 text-sm">
          <span className="font-bold">{state.gazetteer.find((p) => p.id === user.county)?.name ?? user.county} · names and quotes</span>
          <span className="text-muted"> · Rest of Kenya · counts</span>
        </p>
      ) : null}
      <CorpusStrip speakers={shape.speakers} sections={shape.sections} byType={shape.byType} />
      <Tabs current={tab} tabs={TABS} />
      <div className="mt-4 grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_16rem]">
        <div>
          {tab === "place" ? (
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
                issues={issues}
                industries={industries}
                issueFilter={issueFilter}
                industryFilter={industryFilter}
                onIssue={setIssueFilter}
                onIndustry={setIndustryFilter}
              />
              <p className="mt-4 font-bold">{countyName}</p>
              {here.length === 0 ? (
                <EmptyShell
                  structure={<p className="text-sm text-muted">Place-test rules · speakers · industries · share</p>}
                  next={<>No reading yet in this county. <a className="underline" href="/kncci/members">Open the registry</a> to find who is published but not heard.</>}
                  context={`${notHeard.length} published files here with no note yet.`}
                />
              ) : (
                here.map((row) => {
                  const cell = risk.cells.find((c) => c.countyId === row.countyId && c.issue === row.issue);
                  return (
                    <div key={`${row.countyId}-${row.issue}`} className="mt-3">
                      <RuleCard
                        title={`${pretty(row.issue)} in ${row.countyName}${cell ? ` · ${RISK_LABELS[cell.band].place}` : ""}`}
                        rules={row.rules.map((rule) => ({ label: rule.label, met: rule.pass, detail: rule.detail }))}
                      />
                      <p className="mt-2 text-sm">
                        {pretty(row.issue)} in {row.countyName}: <ShareText n={row.numerIds.length} N={speakers(state.sections, (s) => inCounty(s, row.countyId, state.gazetteer)).size} />
                        , across {row.industries.length} {row.industries.length === 1 ? "industry" : "industries"} ({row.industries.join(", ") || "none"}).{" "}
                        {row.placeProblem ? "The place test holds." : "Not a place problem on this evidence."}
                      </p>
                    </div>
                  );
                })
              )}
              <Matrix
                title={`Localities in ${countyName}`}
                note="Same issue, split to the place named in the section."
                rows={localities}
                bands
                onCell={(row, cell) => setSpan(state.sections.find((s) => s.speakerId === cell.numerIds[0] && s.issue === cell.issue)?.id ?? null)}
              />
              <p className="mt-6 text-base font-bold">Complaints heard in {countyName}</p>
              <p className="mt-1 text-sm text-muted">Open one to read the span beside the map.</p>
              <ul className="section-list">
                {state.sections
                  .filter((item) => item.type === "complaint" && inCounty(item, county, state.gazetteer))
                  .map((item) => (
                    <li key={item.id}>
                      <button className={span === item.id ? "is-on" : undefined} type="button" onClick={() => setSpan(item.id)}>
                        {nameOf(item.speakerId)} · {item.industry} · {pretty(item.issue ?? "")}
                        {item.linkedSectionId ? " · ↳ linked consequence" : ""}
                      </button>
                    </li>
                  ))}
              </ul>
              <p className="mt-3 text-sm">
                {notHeard.length
                  ? `Not yet heard here: ${notHeard.map((member) => `${member.name} (${member.sector})`).join(", ")}.`
                  : "Every published business in this county has a note."}
              </p>
            </div>
          ) : null}

          {tab === "industry" ? (
            <div>
              <div className="flex flex-wrap gap-2">
                {industries.map((item) => (
                  <button key={item} type="button" className={item === industry ? "btn-pill btn-pill--sm capitalize" : "btn-pill btn-pill--ghost btn-pill--sm capitalize"} onClick={() => setIndustry(item)}>
                    {item}
                  </button>
                ))}
              </div>
              <p className="mt-4 text-sm">
                Speakers {speakers(state.sections, (item) => item.industry === industry).size}. Place problem needs two or more industries — within one industry the top band is an industry problem.
              </p>
              <div className="mt-3 space-y-2 text-sm">
                {selectedIndustryReading
                  .filter((row) => row.reading.n > 0)
                  .map((row) => (
                    <p key={`${row.industry}-${row.issue}`}>
                      <span className="font-bold capitalize">{pretty(row.issue)}</span> · {RISK_LABELS[row.band][row.band === "place" ? "industry" : "place"]} ·{" "}
                      <ShareText n={row.reading.n} N={row.reading.N} /> across {row.reading.spread} {row.reading.spread === 1 ? "county" : "counties"}.
                      {row.overlap[0]
                        ? ` ${row.overlap[0].speakers} of these sit in ${state.gazetteer.find((place) => place.id === row.overlap[0].county)?.name ?? row.overlap[0].county}, where the same issue is a place problem.`
                        : ""}
                    </p>
                  ))}
              </div>
              <Matrix
                title="Industry by issue"
                note="Every industry on the floor. Click a cell to open a speaker span in scope."
                rows={industryMatrix}
                bands
                kind="industry"
                onCell={(row, cell) => {
                  setIndustry(row.id);
                  const id = cell.numerIds[0];
                  const hit = state.sections.find((s) => s.speakerId === id && s.issue === cell.issue);
                  if (hit) setSpan(hit.id);
                }}
              />
            </div>
          ) : null}

          {tab === "market" ? (
            <div>
              <div className="flex flex-wrap gap-2">
                {["domestic", "eac", "comesa", "europe", "gulf", "asia"].map((item) => (
                  <button key={item} type="button" className={market === item ? "btn-pill btn-pill--sm" : "btn-pill btn-pill--ghost btn-pill--sm"} onClick={() => setMarket(item)}>
                    {MARKET_NAMES[item] ?? item}
                  </button>
                ))}
              </div>
              {callouts.length ? (
                <ul className="mt-4 space-y-2 text-sm">
                  {callouts.map((line) => (
                    <li key={line} className="font-bold">{line}</li>
                  ))}
                </ul>
              ) : null}
              <p className="mt-3 text-sm">
                {speakers(state.sections, (item) => item.market === market).size
                  ? `${speakers(state.sections, (item) => item.market === market).size} speakers named ${MARKET_NAMES[market] ?? market}.`
                  : `No speaker named ${MARKET_NAMES[market] ?? market} yet — the matrix still shows every market that has been named elsewhere.`}
              </p>
              <Matrix
                title="Market by issue"
                note="A speaker is in a row when any section names the market. The issue can sit on a different section of the same note."
                rows={marketMatrix}
                bands
                onCell={(row, cell) => {
                  setMarket(row.id);
                  const hit = state.sections.find((s) => cell.numerIds.includes(s.speakerId) && s.issue === cell.issue);
                  if (hit) setSpan(hit.id);
                }}
              />
            </div>
          ) : null}

          {tab === "review" ? (
            <div className="space-y-4 text-sm">
              <Funnel
                segments={[
                  { id: "low", label: "Low confidence", count: low.length },
                  { id: "dis", label: "Open disagreements", count: state.disagreements.filter((d) => d.status === "open").length },
                  { id: "vol", label: "Volume checks", count: state.sections.filter((item) => item.type === "fact" && typeof item.fact?.value === "number").length },
                  { id: "ask", label: "Ask-shaped complaints", count: state.sections.filter((item) => item.type === "complaint" && item.issue === "finance").length },
                ]}
              />
              <section className="review-block">
                <p className="review-block__title">Low confidence</p>
                {low.length === 0 ? <p className="text-muted">No section sits below 0.9.</p> : null}
                {low.map((item) => (
                  <p key={item.id} className="review-row">
                    <span>
                      {nameOf(item.speakerId)} · section {item.id} · {Math.round(item.confidence * 100)}% sure it is {item.type === "ask" ? "an ask" : `a ${item.type}`}
                      {item.issue ? ` about ${pretty(item.issue).toLowerCase()}` : ""}
                      {CODEBOOK[item.issue ?? item.type] ? <span className="block text-muted">{CODEBOOK[item.issue ?? item.type]}</span> : null}
                    </span>
                    <button type="button" className="linkish" onClick={() => setSpan(item.id)}>Open span</button>
                  </p>
                ))}
              </section>
              <section className="review-block">
                <p className="review-block__title">Disagreements</p>
                {state.disagreements.map((row) => (
                  <div key={row.id} className="review-row">
                    <span>
                      {nameOf(row.memberId)}: the form says <strong>{row.profileValue}</strong>, the speech says <strong>{row.speechValue}</strong>.{" "}
                      <span className="text-muted">{pretty(row.status)}.</span>
                    </span>
                    {row.status === "open" ? (
                      <div className="flex gap-2">
                        <button className="btn-pill btn-pill--sm" type="button" onClick={() => resolveDisagreement(row.id, "speech")}>Use the speech</button>
                        <button className="btn-pill btn-pill--ghost btn-pill--sm" type="button" onClick={() => resolveDisagreement(row.id, "profile")}>Keep the form</button>
                      </div>
                    ) : null}
                  </div>
                ))}
              </section>
              <section className="review-block">
                <p className="review-block__title">Volume checks</p>
                {state.sections
                  .filter((item) => item.type === "fact" && typeof item.fact?.value === "number")
                  .map((item) => {
                    const member = state.members.find((row) => row.id === item.speakerId);
                    const filed = member?.products[0]?.monthlyVolume;
                    if (filed == null || filed === item.fact?.value) return null;
                    return (
                      <p key={item.id} className="review-row">
                        <span>
                          {nameOf(item.speakerId)} said {Number(item.fact?.value).toLocaleString("en-GB")} kg a month. The file says {filed.toLocaleString("en-GB")} kg.
                        </span>
                        <button type="button" className="linkish" onClick={() => openVolumeCheck(item.speakerId, item.id)}>Open a volume check</button>
                      </p>
                    );
                  })}
              </section>
              <section className="review-block">
                <p className="review-block__title">Ask-shaped complaints</p>
                {state.sections
                  .filter((item) => item.type === "complaint" && item.issue === "finance")
                  .map((item) => (
                    <p key={item.id} className="review-row">
                      <span>{nameOf(item.speakerId)} · {CODEBOOK.finance}</span>
                      <button type="button" className="linkish" onClick={() => correctSection(item.id, { type: "ask", issue: null })}>Retype as an ask</button>
                    </p>
                  ))}
              </section>
              <p className="text-muted">
                {state.corrections.length} {state.corrections.length === 1 ? "correction" : "corrections"} on the log.{" "}
                {state.sections.filter((item) => item.linkedSectionId).length}{" "}
                {state.sections.filter((item) => item.linkedSectionId).length === 1 ? "note is" : "notes are"} linked to a cause.
              </p>
            </div>
          ) : null}

          {tab === "beside-demand" ? (
            <div className="mt-2 space-y-4">
              <div className="flex flex-wrap gap-2 text-sm">
                {state.requirements
                  .filter((item) => item.status === "active")
                  .map((requirement) => (
                    <button key={requirement.id} type="button" className={reqId === requirement.id ? "btn-pill btn-pill--sm" : "btn-pill btn-pill--ghost btn-pill--sm"} onClick={() => setReqId(requirement.id)}>
                      {pretty(requirement.productFamily)} · {requirement.monthlyVolume.toLocaleString("en-GB")} {requirement.unit}
                    </button>
                  ))}
              </div>
              {state.requirements
                .filter((item) => item.status === "active" && (!reqId || item.id === reqId))
                .map((requirement) => {
                  const party = state.counterparties.find((item) => item.id === requirement.counterpartyId);
                  const ranked = rankFor(
                    state.members.filter((member) => member.published && !member.held),
                    requirement,
                  ).slice(0, 5);
                  return (
                    <section key={requirement.id}>
                      <p className="font-bold">
                        {party ? partyNameFor(viewer, party, state) : "A party"} · {requirement.monthlyVolume.toLocaleString("en-GB")} {requirement.unit}{" "}
                        {requirement.productFamily}
                      </p>
                      {ranked.map((row) => (
                        <MemberEvidence key={row.member.id} memberId={row.member.id} requirementId={requirement.id} />
                      ))}
                    </section>
                  );
                })}
            </div>
          ) : null}

          {tab === "briefing" ? (
            <div className="mt-2 text-sm space-y-3">
              <p className="text-base font-bold">{drafted.title}</p>
              <ul className="briefing-draft">
                {drafted.lines.map((line, index) => (
                  <li key={`${line.kind}-${index}`} className={line.publishable ? "" : "text-muted"}>
                    {line.text}
                    {!line.publishable ? " · chamber only" : ""}
                  </li>
                ))}
              </ul>
              <button
                className="mt-3 btn-pill btn-pill--sm"
                type="button"
                onClick={() =>
                  saveBriefing(
                    drafted.title,
                    drafted.filter,
                    drafted.lines.filter((l) => l.publishable).map((l) => l.text),
                  )
                }
              >
                Save briefing
              </button>
              <ul className="mt-3 space-y-2">
                {state.briefings.length === 0 ? (
                  <EmptyShell
                    structure={<p className="text-muted">Saved briefings will list here with title, filter and date.</p>}
                    next={<>Save the draft above, then publish from the national desk.</>}
                    context={`${readings.filter((r) => r.placeProblem).length} place problems ready to cite.`}
                  />
                ) : null}
                {state.briefings.map((briefing) => (
                  <li key={briefing.id}>
                    {briefing.title} · {briefing.audience ?? "chamber"} · {briefing.lines.slice(0, 2).join(" · ")}
                    {briefing.audience !== "members" && user?.role === "kncci_national" ? (
                      <button type="button" className="underline ml-2" onClick={() => publishBriefing(briefing.id)}>
                        Publish to members
                      </button>
                    ) : null}
                  </li>
                ))}
              </ul>
            </div>
          ) : null}
        </div>
        <aside className="border border-line bg-white p-5 text-sm lg:sticky lg:top-6">
          <p className="text-muted">Span</p>
          {section ? (
            quoteHeld ? (
              <p className="mt-2">Held by the {state.gazetteer.find((place) => place.id === countyOf(section.placeId, state.gazetteer))?.name ?? "other"} chapter.</p>
            ) : (
              <>
                <p className="mt-2 font-bold">
                  {nameOf(section.speakerId)} · {section.id}
                </p>
                <p className="mt-2">{section.quoteEn}</p>
                <p className="mt-2 text-muted">
                  {section.activity ?? "No activity"} · {section.industrySource} · {section.placeSource} · {section.confidence}
                </p>
                <SpanPlayer start={section.start} end={section.end} quote={section.quoteOrig} />
              </>
            )
          ) : (
            <p className="mt-2">Choose a section.</p>
          )}
        </aside>
      </div>
    </>
  );
}

export default function HearingPage() {
  return (
    <Suspense>
      <Hearing />
    </Suspense>
  );
}

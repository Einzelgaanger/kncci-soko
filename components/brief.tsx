"use client";

import { useMemo, useState } from "react";
import { countyRows, corpusShape, industryRows, issueIndex, localityRows, marketRows, placeReadings } from "@/lib/atlas";
import { ISSUE_HUE } from "@/components/chrome";
import { PageHeader, PortalSection, StatCard } from "@/components/portal";
import { BandLegend } from "@/components/viz/band-legend";
import { Matrix } from "@/components/viz/matrix";
import { MARKET_NAMES } from "@/lib/read";
import { countyOf } from "@/lib/hearing";
import { countyRisk } from "@/lib/risk";
import { coverage, rankFor } from "@/lib/match";
import { partyLabel } from "@/lib/access";
import { useSoko } from "@/lib/store";

function pretty(value: string) {
  const text = value.replaceAll("_", " ");
  return text.charAt(0).toUpperCase() + text.slice(1);
}

export function AtlasView() {
  const { state, user } = useSoko();
  const issues = useMemo(() => issueIndex(state.sections).map((row) => row.issue), [state.sections]);
  const ranked = useMemo(() => issueIndex(state.sections), [state.sections]);
  const counties = useMemo(() => countyRows(state.sections, state.gazetteer, issues), [state.sections, state.gazetteer, issues]);
  const industries = useMemo(() => industryRows(state.sections, issues), [state.sections, issues]);
  const markets = useMemo(() => marketRows(state.sections, issues), [state.sections, issues]);
  const readings = useMemo(() => placeReadings(state.sections, state.gazetteer), [state.sections, state.gazetteer]);
  const shape = useMemo(() => corpusShape(state.sections), [state.sections]);
  const risk = useMemo(() => countyRisk(state.sections, state.gazetteer, state.members), [state.sections, state.gazetteer, state.members]);
  const [open, setOpen] = useState<{ title: string; ids: string[] } | null>(null);
  const [countyId, setCountyId] = useState(readings[0]?.countyId ?? "baringo");
  const places = useMemo(() => localityRows(state.sections, state.gazetteer, countyId, issues), [state.sections, state.gazetteer, countyId, issues]);

  function nameOf(id: string) {
    const member = state.members.find((item) => item.id === id);
    const home = state.sections.find((section) => section.speakerId === id);
    const county = home ? countyOf(home.placeId, state.gazetteer) : "";
    if (user?.role === "kncci_county" && county !== user.county) return "a speaker in another county";
    return member?.name ?? id;
  }

  function reveal(title: string, ids: string[]) {
    setOpen({ title, ids });
  }

  const lead = readings.filter((row) => row.placeProblem);
  const countyName = state.gazetteer.find((place) => place.id === countyId)?.name ?? countyId;

  return (
    <>
      <PageHeader title="Reports" subtitle="The hearing, counted, then cut by place, industry and market. Click any bar or cell to see who is behind the number." />

      <div className="portal-callout report-findings">
        {lead.length ? (
          lead.map((row) => (
            <p key={`${row.countyId}-${row.issue}`}>
              <strong>{row.countyName}.</strong> {pretty(row.issue)} is named by {row.label} speakers, across {row.industries.join(", ")}. The place test holds.
            </p>
          ))
        ) : (
          <p>Open a county. The place test is waiting on three rules: speakers, industries, and share.</p>
        )}
      </div>

      <div className="portal-metrics">
        <StatCard label="Sections" value={shape.sections} context={shape.byType.map((row) => `${row.type} ${row.sections}`).join(" · ")} />
        <StatCard label="Speakers" value={shape.speakers} context="A complaint counts once per speaker, per issue, per place." />
        <StatCard
          label="Complaint sections"
          value={shape.byType.find((row) => row.type === "complaint")?.sections ?? 0}
          context={`${shape.byType.find((row) => row.type === "complaint")?.speakers ?? 0} speakers complained. Identity, fact and ask stay out of the share.`}
        />
      </div>

      <PortalSection title="Issues, as a share of every speaker" desc="Each bar is speakers who raised the issue over every speaker heard. Click a bar to see the names.">
        {ranked.map((row) => (
          <button key={row.issue} type="button" className="meter" onClick={() => reveal(`${pretty(row.issue)} · ${row.label}`, row.numerIds)}>
            <span>{pretty(row.issue)}</span>
            <span className="meter-track" aria-hidden>
              <span className="meter-fill" style={{ width: `${Math.round(row.share * 100)}%`, background: ISSUE_HUE[row.issue] ?? "#1A2420" }} />
            </span>
            <span className="meter-n">{row.label}</span>
          </button>
        ))}
      </PortalSection>

      <PortalSection title="County by issue" desc="The complaint sits in the county. The denominator is every speaker heard there.">
        <div className="report-split">
          <Matrix rows={counties} bands onCell={(row, cell) => reveal(`${row.label} · ${pretty(cell.issue)} · ${cell.label}`, cell.numerIds)} />
          <BandLegend counts={risk.bandCounts} kind="place" />
        </div>
      </PortalSection>

      <PortalSection
        title="The place test, rule by rule"
        desc="A place problem needs all three: 3 speakers, 2 industries, and at least half the speakers in the county. The dominant issue is the one named by the most speakers. A tie is kept."
      >
        <div className="grid gap-3 lg:grid-cols-2">
          {readings.map((row) => (
            <article key={`${row.countyId}-${row.issue}`} className="place-card">
              <button
                type="button"
                className="text-left"
                onClick={() => {
                  setCountyId(row.countyId);
                  reveal(`${row.countyName} · ${pretty(row.issue)}`, row.numerIds);
                }}
              >
                <span className={row.placeProblem ? "chip chip-amber" : "chip chip-ink"}>{row.placeProblem ? "Place problem" : "Rules still open"}</span>
                <p className="mt-2 text-lg font-bold">{row.countyName}</p>
                <p className="text-sm text-muted">
                  {pretty(row.issue)} · {row.label}
                </p>
              </button>
              <ul className="rule-card__rules">
                {row.rules.map((rule) => (
                  <li key={rule.label}>
                    <span className={rule.pass ? "rule-mark is-met" : "rule-mark"}>{rule.pass ? "Met" : "Open"}</span>
                    <span className="rule-label">{rule.label}</span>
                    <span className="rule-detail">{rule.detail}</span>
                  </li>
                ))}
              </ul>
            </article>
          ))}
        </div>
      </PortalSection>

      <PortalSection title={`Inside ${countyName}`} desc="Same issue, split to the place named in the section. Kabarnet can move without the rest of Baringo moving with it.">
        <div className="flex flex-wrap gap-2">
          {counties.map((row) => (
            <button
              key={row.id}
              type="button"
              className={row.id === countyId ? "btn-pill btn-pill--sm" : "btn-pill btn-pill--ghost btn-pill--sm"}
              onClick={() => setCountyId(row.id)}
            >
              {row.label}
            </button>
          ))}
        </div>
        <Matrix rows={places} bands onCell={(row, cell) => reveal(`${row.label} · ${pretty(cell.issue)} · ${cell.label}`, cell.numerIds)} />
      </PortalSection>

      <PortalSection
        title="Industry by issue"
        desc="The complaint is labelled with the industry heard in the speech. A beekeeper filed under another sector still sits here when the section says honey."
      >
        <Matrix
          rows={industries}
          bands
          kind="industry"
          onCell={(row, cell) => reveal(`${pretty(row.label)} · ${pretty(cell.issue)} · ${cell.label}`, cell.numerIds)}
        />
      </PortalSection>

      <PortalSection
        title="Market joined to the issue"
        desc="A speaker is in this row when any section names the market. The issue can sit on a different section of the same note."
      >
        <Matrix
          rows={markets}
          bands
          onCell={(row, cell) => reveal(`${MARKET_NAMES[row.label] ?? pretty(row.label)} · ${pretty(cell.issue)} · ${cell.label}`, cell.numerIds)}
        />
      </PortalSection>

      <Supply />

      {open ? (
        <aside className="name-drawer" role="dialog" aria-label={open.title}>
          <div className="flex items-start justify-between gap-4">
            <p className="text-lg font-bold">{open.title}</p>
            <button type="button" className="btn-pill btn-pill--ghost btn-pill--sm" onClick={() => setOpen(null)}>
              Close
            </button>
          </div>
          <p className="mt-2 text-sm leading-relaxed">{open.ids.length ? open.ids.map(nameOf).join(", ") : "No speaker in this cell."}</p>
        </aside>
      ) : null}
    </>
  );
}

function Supply() {
  const { state, user } = useSoko();
  const active = state.requirements.filter((item) => item.status === "active");
  return (
    <PortalSection
      title="Supply set against a live requirement"
      desc="Strict keeps a business only when every named certificate is verified. Relaxed keeps every business the score will rank, and stops once the volume is met. A mentorship gate stays off both bars."
    >
      <div className="grid gap-3 lg:grid-cols-2">
        {active.map((requirement) => {
          const cover = coverage(state.members, requirement);
          const ranked = rankFor(state.members, requirement).slice(0, 5);
          const party = state.counterparties.find((item) => item.id === requirement.counterpartyId);
          return (
            <article key={requirement.id} className="place-card">
              <p className="kicker">
                {user?.role === "kncci_county" && party ? partyLabel(party, requirement.productFamily) : (party?.org ?? requirement.counterpartyId)} ·{" "}
                {MARKET_NAMES[requirement.market] ?? pretty(requirement.market)} · {requirement.monthlyVolume.toLocaleString("en-GB")} {requirement.unit}
              </p>
              <h3 className="mt-1 text-base font-bold leading-snug">{requirement.text}</h3>
              <div className="mt-2">
                <Meter label="Strict" pct={cover.strict.pct} detail={`${cover.strict.total.toLocaleString("en-GB")} ${requirement.unit} · ${cover.strict.names.join(", ") || "none verified"}`} />
                <Meter label="Relaxed" pct={cover.relaxed.pct} detail={`${cover.relaxed.total.toLocaleString("en-GB")} ${requirement.unit} · ${cover.relaxed.names.join(", ") || "none"}`} />
              </div>
              <ol className="mt-2">
                {ranked.map((row) => (
                  <li key={row.member.id} className="flex items-baseline justify-between gap-4 border-b border-line py-1.5 text-sm">
                    <span className="font-semibold">{row.member.name}</span>
                    <span className="text-muted tabular-nums">
                      {row.score} of 100{row.gated ? " · mentorship route" : ` · stage ${row.stage}`}
                    </span>
                  </li>
                ))}
              </ol>
              <p className="mt-3 text-sm leading-relaxed text-muted">{cover.sentence}</p>
            </article>
          );
        })}
      </div>
    </PortalSection>
  );
}

function Meter({ label, pct, detail }: { label: string; pct: number; detail: string }) {
  return (
    <div className="py-1.5">
      <div className="flex items-baseline justify-between gap-3 text-sm">
        <span className="font-semibold">{label}</span>
        <span className="text-lg font-bold tabular-nums">{pct}%</span>
      </div>
      <span className="meter-track mt-1" aria-hidden>
        <span className="meter-fill" style={{ width: `${Math.min(100, Math.max(0, pct))}%`, background: "#1A2420" }} />
      </span>
      <p className="mt-1 text-xs text-muted">{detail}</p>
    </div>
  );
}

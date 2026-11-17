"use client";

import { useMemo, useState } from "react";
import { countyRows, corpusShape, industryRows, issueIndex, localityRows, marketRows, placeReadings, type AtlasRow, type IssueCell } from "@/lib/atlas";
import { ISSUE_HUE } from "@/components/chrome";
import { countyOf } from "@/lib/hearing";
import { coverage, rankFor } from "@/lib/match";
import { useSoko } from "@/lib/store";

function pretty(value: string) {
  const text = value.replaceAll("_", " ");
  return text.charAt(0).toUpperCase() + text.slice(1);
}

export function AtlasView({ focus = "all" }: { focus?: "all" | "county" }) {
  const { state, user } = useSoko();
  const issues = useMemo(() => issueIndex(state.sections).map((row) => row.issue), [state.sections]);
  const ranked = useMemo(() => issueIndex(state.sections), [state.sections]);
  const counties = useMemo(() => countyRows(state.sections, state.gazetteer, issues), [state.sections, state.gazetteer, issues]);
  const industries = useMemo(() => industryRows(state.sections, issues), [state.sections, issues]);
  const markets = useMemo(() => marketRows(state.sections, issues), [state.sections, issues]);
  const readings = useMemo(() => placeReadings(state.sections, state.gazetteer), [state.sections, state.gazetteer]);
  const shape = useMemo(() => corpusShape(state.sections), [state.sections]);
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

  return (
    <div className={focus === "all" ? "brief" : "brief brief-inset"}>
      {focus === "all" ? (
        <header className="report-mast">
          <p className="kicker">KNCCI hearing</p>
          <h1>Counted, then cut by place, industry and market.</h1>
          <div className="mast-findings">
            {lead.length ? lead.map((row) => (
              <p key={`${row.countyId}-${row.issue}`}>
                {row.countyName}. {pretty(row.issue)} is named by {row.label} speakers, across {row.industries.join(", ")}. The place test holds.
              </p>
            )) : <p>Open a county. The place test is waiting on three rules: speakers, industries, and share.</p>}
          </div>
        </header>
      ) : null}

      {focus === "all" ? (
        <section>
          <div className="stat-row">
            <div className="stat"><p className="kicker">Sections</p><p className="figure mt-3">{shape.sections}</p></div>
            <div className="stat"><p className="kicker">Speakers</p><p className="figure mt-3">{shape.speakers}</p></div>
            <div className="stat"><p className="kicker">Complaint sections</p><p className="figure mt-3">{shape.byType.find((row) => row.type === "complaint")?.sections ?? 0}</p></div>
          </div>
          <div className="type-strip" aria-label="Section types">
            {shape.byType.map((row) => (
              <div key={row.type} style={{ flexGrow: Math.max(row.sections, 0.35) }}>
                <span className="type-n">{row.sections}</span>
                <span className="type-l">{row.type}</span>
                <span className="type-s">{row.speakers} speakers</span>
              </div>
            ))}
          </div>
          <p className="mt-3 max-w-2xl text-sm text-muted">A complaint counts once per speaker, per issue, per place. Identity, fact and ask are in the corpus and stay out of the complaint share.</p>
        </section>
      ) : null}

      <section className="mt-10">
        <h2 className="text-3xl">Issues, as a share of every speaker</h2>
        <div className="mt-4">
          {ranked.map((row) => (
            <button key={row.issue} className="meter" onClick={() => reveal(`${pretty(row.issue)} · ${row.label}`, row.numerIds)}>
              <span className="capitalize">{pretty(row.issue)}</span>
              <span className="meter-track" aria-hidden>
                <span className="meter-fill" style={{ width: `${Math.round(row.share * 100)}%`, background: ISSUE_HUE[row.issue] ?? "#1A2420" }} />
              </span>
              <span className="meter-n">{row.label}</span>
            </button>
          ))}
        </div>
      </section>

      <Matrix
        title="County by issue"
        note="The complaint sits in the county. The denominator is every speaker heard there."
        rows={counties}
        onCell={(row, cell) => reveal(`${row.label} · ${pretty(cell.issue)} · ${cell.label}`, cell.numerIds)}
      />

      {focus === "all" ? (
        <>
          <section className="mt-12">
            <h2 className="text-3xl">The place test, rule by rule</h2>
            <p className="mt-2 max-w-2xl text-sm text-muted">A place problem needs all three: 3 speakers, 2 industries, and at least half the speakers in the county. The dominant issue is the one named by the most speakers. A tie is kept.</p>
            <div className="mt-5 grid gap-4 lg:grid-cols-2">
              {readings.map((row) => (
                <article key={`${row.countyId}-${row.issue}`} className="place-card">
                  <button className="text-left" onClick={() => { setCountyId(row.countyId); reveal(`${row.countyName} · ${pretty(row.issue)}`, row.numerIds); }}>
                    <p className="kicker">{row.placeProblem ? "Place problem" : "Rules still open"}</p>
                    <p className="mt-1 font-display text-2xl">{row.countyName}</p>
                    <p className="capitalize text-muted">{pretty(row.issue)} · {row.label}</p>
                  </button>
                  <ul className="mt-4 space-y-2">
                    {row.rules.map((rule) => (
                      <li key={rule.label} className="flex items-baseline justify-between gap-3 text-sm">
                        <span>{rule.label}</span>
                        <span className={rule.pass ? "chip chip-lake" : "chip chip-ink"}>{rule.pass ? "Met" : "Open"} · {rule.detail}</span>
                      </li>
                    ))}
                  </ul>
                </article>
              ))}
            </div>
          </section>

          <section className="mt-12">
            <div className="flex flex-wrap items-end justify-between gap-3">
              <h2 className="text-3xl">Inside {state.gazetteer.find((place) => place.id === countyId)?.name}</h2>
              <div className="flex flex-wrap gap-2">
                {counties.map((row) => (
                  <button key={row.id} className={row.id === countyId ? "chip chip-lake" : "chip chip-ink"} onClick={() => setCountyId(row.id)}>{row.label}</button>
                ))}
              </div>
            </div>
            <p className="mt-2 text-sm text-muted">Same issue, split to the place named in the section. Kabarnet can move without the rest of Baringo moving with it.</p>
            <Matrix rows={places} onCell={(row, cell) => reveal(`${row.label} · ${pretty(cell.issue)} · ${cell.label}`, cell.numerIds)} />
          </section>

          <Matrix
            title="Industry by issue"
            note="The complaint is labelled with the industry heard in the speech. A beekeeper filed under another sector still sits here when the section says honey."
            rows={industries}
            onCell={(row, cell) => reveal(`${pretty(row.label)} · ${pretty(cell.issue)} · ${cell.label}`, cell.numerIds)}
          />

          <Matrix
            title="Market joined to the issue"
            note="A speaker is in this row when any section names the market. The issue can sit on a different section of the same note. That is the domestic-roads rule, applied to every market."
            rows={markets}
            onCell={(row, cell) => reveal(`${pretty(row.label)} · ${pretty(cell.issue)} · ${cell.label}`, cell.numerIds)}
          />

          <Supply />
        </>
      ) : null}

      {open ? (
        <aside className="name-drawer">
          <div className="flex items-start justify-between gap-4">
            <p className="font-display text-2xl">{open.title}</p>
            <button className="text-sm font-bold" onClick={() => setOpen(null)}>Close</button>
          </div>
          <p className="mt-3 text-sm leading-relaxed">{open.ids.length ? open.ids.map(nameOf).join(", ") : "No speaker in this cell."}</p>
        </aside>
      ) : null}
    </div>
  );
}

function Matrix({ title, note, rows, onCell }: { title?: string; note?: string; rows: AtlasRow[]; onCell: (row: AtlasRow, cell: IssueCell) => void }) {
  const issues = rows[0]?.cells.map((cell) => cell.issue) ?? [];
  if (!rows.length) return null;
  return (
    <section className="mt-12">
      {title ? <h2 className="text-3xl">{title}</h2> : null}
      {note ? <p className="mt-2 max-w-2xl text-sm text-muted">{note}</p> : null}
      <div className="matrix-scroll mt-4">
        <table className="matrix">
          <thead>
            <tr>
              <th>Slice</th>
              {issues.map((issue) => <th key={issue} className="capitalize">{pretty(issue)}</th>)}
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => (
              <tr key={row.id}>
                <th>
                  <span className="row-name capitalize">{row.label}</span>
                  <span className="row-n">{row.speakerIds.length} speakers</span>
                </th>
                {row.cells.map((cell) => (
                  <td key={cell.issue}>
                    <button className="cell-btn" data-hot={cell.n > 0} onClick={() => onCell(row, cell)}>
                      <span className={cell.n ? "cell-n" : "cell-n is-zero"}>{cell.n}</span>
                      <span className="cell-d">of {cell.N}</span>
                      <span className="cell-bar" style={{ width: `${Math.round(cell.share * 100)}%`, background: ISSUE_HUE[cell.issue] ?? "#1A2420" }} />
                    </button>
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}

function Supply() {
  const { state } = useSoko();
  const active = state.requirements.filter((item) => item.status === "active");
  return (
    <section className="mt-14">
      <h2 className="text-3xl">Supply set against a live requirement</h2>
      <p className="mt-2 max-w-2xl text-sm text-muted">Strict keeps a business only when every named certificate is verified. Relaxed keeps every business the score will rank, and stops once the volume is met. A mentorship gate stays off both bars.</p>
      <div className="mt-6 space-y-10">
        {active.map((requirement) => {
          const cover = coverage(state.members, requirement);
          const ranked = rankFor(state.members, requirement).slice(0, 5);
          const party = state.counterparties.find((item) => item.id === requirement.counterpartyId);
          return (
            <article key={requirement.id}>
              <p className="kicker">{party?.org ?? requirement.counterpartyId} · {requirement.market} · {requirement.monthlyVolume.toLocaleString("en-GB")} {requirement.unit}</p>
              <h3 className="mt-1 max-w-3xl font-display text-2xl leading-snug">{requirement.text}</h3>
              <div className="mt-4 max-w-xl">
                <Meter label="Strict" pct={cover.strict.pct} detail={`${cover.strict.total.toLocaleString("en-GB")} ${requirement.unit} · ${cover.strict.names.join(", ") || "none verified"}`} />
                <Meter label="Relaxed" pct={cover.relaxed.pct} detail={`${cover.relaxed.total.toLocaleString("en-GB")} ${requirement.unit} · ${cover.relaxed.names.join(", ") || "none"}`} />
              </div>
              <ol className="mt-4 max-w-xl">
                {ranked.map((row) => (
                  <li key={row.member.id} className="flex items-baseline justify-between gap-4 border-b border-line py-2">
                    <span className="font-display text-xl">{row.member.name}</span>
                    <span className="text-sm">{row.score}{row.gated ? " · mentorship route" : ` · stage ${row.stage}`}</span>
                  </li>
                ))}
              </ol>
              <p className="mt-3 max-w-2xl text-sm leading-relaxed">{cover.sentence}</p>
            </article>
          );
        })}
      </div>
    </section>
  );
}

function Meter({ label, pct, detail }: { label: string; pct: number; detail: string }) {
  return (
    <div className="py-2">
      <div className="flex items-baseline justify-between gap-3 text-sm">
        <span>{label}</span>
        <span className="font-display text-2xl">{pct}%</span>
      </div>
      <span className="meter-track mt-1" aria-hidden>
        <span className="meter-fill" style={{ width: `${Math.min(100, Math.max(0, pct))}%`, background: "#1A2420" }} />
      </span>
      <p className="mt-1 text-sm text-muted">{detail}</p>
    </div>
  );
}

"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { Blockers } from "@/components/evidence";
import { EmptyShell, FilterBar, PageHeader, Pager, PortalSection, ScaleLine, StatCard } from "@/components/portal";
import { useCounterpartiesPage } from "@/lib/floor/hooks";
import { thesisFit } from "@/lib/invest";
import { coverage, rankFor } from "@/lib/match";
import { useSoko } from "@/lib/store";
import type { Counterparty } from "@/lib/types";

const PAGE_SIZE = 20;
const TYPES = [
  { id: "all", label: "All" },
  { id: "buyer", label: "Buyers" },
  { id: "investor", label: "Investors" },
  { id: "partner", label: "Partners" },
] as const;

function typeSummary(parties: Counterparty[], kind: Counterparty["type"], state: ReturnType<typeof useSoko>["state"]) {
  const group = parties.filter((party) => party.type === kind);
  const cleared = group.filter((party) => party.cleared).length;
  const asks = state.requirements.filter((item) => item.status === "active" && group.some((p) => p.id === item.counterpartyId)).length;
  const intros = state.introRequests.filter(
    (intro) => intro.status !== "closed" && group.some((p) => p.id === intro.counterpartyId),
  ).length;
  if (kind === "investor") {
    const theses = group.filter((p) => p.thesis).length;
    const openings = state.members.filter(
      (m) =>
        m.seekingInvestment &&
        m.published &&
        group.some((p) => p.thesis && thesisFit(p.thesis!, m.seekingInvestment!, m.sector).met >= 2),
    ).length;
    return `${group.length} on file · ${cleared ? Math.round((100 * cleared) / group.length) : 0}% cleared · ${theses} theses · ${openings} openings fit`;
  }
  if (kind === "partner") {
    const hours = group.reduce((sum, p) => sum + (p.hoursPerMonth ?? 0), 0);
    const mentor = state.introRequests.filter(
      (i) => i.purpose === "mentor" && i.status !== "closed" && group.some((p) => p.id === i.counterpartyId),
    ).length;
    return `${group.length} on file · ${hours} h/month offered · ${mentor} mentor intro${mentor === 1 ? "" : "s"} open`;
  }
  return `${group.length} on file · ${cleared ? Math.round((100 * cleared) / group.length) : 0}% cleared · ${asks} active asks · ${intros} in flight`;
}

export default function CounterpartiesPage() {
  const { state } = useSoko();
  const [type, setType] = useState<(typeof TYPES)[number]["id"]>("all");
  const [q, setQ] = useState("");
  const [page, setPage] = useState(1);

  const query = useMemo(
    () => ({ type: type === "all" ? undefined : type, q: q.trim() || undefined, page, pageSize: PAGE_SIZE }),
    [type, q, page],
  );
  const listed = useCounterpartiesPage(query);
  const published = state.members.filter((member) => member.published && !member.held);
  const activeAsks = state.requirements.filter((item) => item.status === "active");
  const actionsFor = (partyId: string) =>
    state.usageEvents.filter((event) => state.users.find((user) => user.id === event.actorId)?.counterpartyId === partyId).length;

  const buyers = state.counterparties.filter((party) => party.type === "buyer");
  const investors = state.counterparties.filter((party) => party.type === "investor");
  const partners = state.counterparties.filter((party) => party.type === "partner");

  const visibleAsks = useMemo(() => {
    const partyIds = new Set(listed.rows.map((p) => p.id));
    return activeAsks.filter((item) => partyIds.has(item.counterpartyId));
  }, [listed.rows, activeAsks]);

  const typeHasRequirements =
    type === "all"
      ? activeAsks.length > 0 || listed.rows.some((p) => state.requirements.some((r) => r.counterpartyId === p.id))
      : activeAsks.some((ask) => state.counterparties.find((p) => p.id === ask.counterpartyId)?.type === type);

  return (
    <>
      <PageHeader title="Counterparties" subtitle="Buyers, investors, and partners, joined to the requirements they filed and the businesses those requirements actually score." />
      <div className="portal-metrics">
        <StatCard label="Buyers" value={buyers.length} context={typeSummary(state.counterparties, "buyer", state)} />
        <StatCard label="Investors" value={investors.length} context={typeSummary(state.counterparties, "investor", state)} tone="gold" />
        <StatCard label="Partners" value={partners.length} context={typeSummary(state.counterparties, "partner", state)} />
        <StatCard
          label="Active asks"
          value={activeAsks.length}
          context={`${state.introRequests.filter((i) => i.status !== "closed").length} introductions open`}
          tone="gold"
          href="/kncci/introductions"
        />
      </div>
      <PortalSection title="Parties" desc="Coverage and blockers follow the visible page. Commercial talk stays off this site.">
        <FilterBar>
          <div className="flex flex-wrap gap-2">
            {TYPES.map((chip) => (
              <button
                key={chip.id}
                type="button"
                className={type === chip.id ? "btn-pill btn-pill--sm" : "btn-pill btn-pill--ghost btn-pill--sm"}
                onClick={() => {
                  setType(chip.id);
                  setPage(1);
                }}
              >
                {chip.label}
              </button>
            ))}
          </div>
          <label className="text-sm">
            Search
            <input
              className="find mt-1 block min-w-[12rem]"
              value={q}
              placeholder="Organisation or name…"
              onChange={(event) => {
                setQ(event.target.value);
                setPage(1);
              }}
            />
          </label>
        </FilterBar>
        <ScaleLine showing={`${listed.rows.length} parties`} total={listed.total} filters={type !== "all" ? TYPES.find((t) => t.id === type)?.label : undefined} />
        {!typeHasRequirements && type !== "all" ? (
          <EmptyShell
            structure={<FunnelPlaceholder />}
            next={
              <>
                No active requirement sits with a {type}.{" "}
                <Link className="underline" href="/kncci/introductions">
                  Open introductions
                </Link>{" "}
                when a party files an ask.
              </>
            }
            context={`${activeAsks.length} active ask${activeAsks.length === 1 ? "" : "s"} on the floor across all types.`}
          />
        ) : null}
        {listed.rows.map((party) => {
          const asks = state.requirements.filter((item) => item.counterpartyId === party.id);
          return (
            <article key={party.id} className="party-card">
              <header className="party-card__head">
                <div>
                  <h3>{party.org}</h3>
                  <p>
                    {party.name} · {party.country} · {actionsFor(party.id)} recorded {actionsFor(party.id) === 1 ? "action" : "actions"}
                  </p>
                </div>
                <span className="flex flex-wrap gap-1.5">
                  <span className="chip chip-ink capitalize">{party.type}</span>
                  <span className={party.cleared ? "chip chip-lake" : "chip chip-amber"}>{party.cleared ? "Cleared" : "Not cleared"}</span>
                </span>
              </header>
              <div className="prop-grid wide">
                <div className="prop">
                  <span>Region</span>
                  <strong>{party.region}</strong>
                </div>
                <div className="prop">
                  <span>Organisation type</span>
                  <strong className="capitalize">{party.orgType}</strong>
                </div>
                <div className="prop">
                  <span>Record</span>
                  <strong className="mono">{party.id}</strong>
                </div>
                {party.thesis ? (
                  <div className="prop">
                    <span>Ticket</span>
                    <strong>
                      {party.thesis.ticket} · {party.thesis.instruments.join(", ")}
                    </strong>
                  </div>
                ) : null}
                {party.expertise ? (
                  <div className="prop">
                    <span>Expertise</span>
                    <strong>
                      {party.expertise.map((item) => item.replaceAll("_", " ")).join(", ")} · {party.hoursPerMonth ?? 0} h / month
                    </strong>
                  </div>
                ) : null}
              </div>
              {asks.length === 0 ? <p className="pad-note">No requirement on file.</p> : null}
              {asks.map((ask) => {
                const ranked = rankFor(published, ask);
                const cover = coverage(state.members, ask);
                return (
                  <div key={ask.id} className="party-card__ask">
                    <article className="evidence">
                      <p className="meta">
                        Requirement {ask.id} · {ask.status} · {ask.market} · {ask.monthlyVolume.toLocaleString("en-GB")} {ask.unit}
                      </p>
                      <p className="party-card__ask-text">{ask.text}</p>
                      <div className="coverage-pair">
                        <span>
                          <strong>{cover.strict.pct}%</strong> strict coverage · {cover.strict.total.toLocaleString("en-GB")} {ask.unit}
                        </span>
                        <span>
                          <strong>{cover.relaxed.pct}%</strong> relaxed · {cover.relaxed.total.toLocaleString("en-GB")} {ask.unit}
                        </span>
                      </div>
                      <p>{cover.sentence}</p>
                      <Blockers requirementId={ask.id} heading="What blocks this ask" />
                    </article>
                    <div className="table-wrap">
                      <table className="obj-table">
                        <thead>
                          <tr>
                            <th>Rank</th>
                            <th>Business</th>
                            <th>Score</th>
                            <th>Gate</th>
                            <th>Reading</th>
                          </tr>
                        </thead>
                        <tbody>
                          {ranked.slice(0, 5).map((row, index) => (
                            <tr key={row.member.id}>
                              <td className="num">{index + 1}</td>
                              <td>
                                <Link href={`/kncci/members/${row.member.id}`}>{row.member.name}</Link>
                              </td>
                              <td className="num">{row.score}</td>
                              <td>{row.gated ? "Closed" : "Open"}</td>
                              <td>{row.reasons.join(" ")}</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                );
              })}
            </article>
          );
        })}
        <Pager page={listed.page} pageSize={listed.pageSize} total={listed.total} onPage={setPage} />
        {visibleAsks.length > 0 ? (
          <p className="pad-note mt-3">
            {visibleAsks.length} active ask{visibleAsks.length === 1 ? "" : "s"} on this page · strict coverage shown per requirement above.
          </p>
        ) : null}
      </PortalSection>
    </>
  );
}

function FunnelPlaceholder() {
  return (
    <div className="funnel space-y-2 opacity-60">
      {["Active asks", "Coverage read", "Introduction"].map((label) => (
        <div key={label} className="funnel-row">
          <div className="flex justify-between text-sm">
            <span>{label}</span>
            <span>0</span>
          </div>
          <span className="meter-track mt-1 block h-2" aria-hidden />
        </div>
      ))}
    </div>
  );
}
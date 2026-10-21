"use client";

import { PageIntro, Panel, Meter } from "@/components/ui";
import { actors } from "@/lib/data";
import { formatAmount, kindLabel } from "@/lib/format";
import { capacityOf, certStatus, parseBrief, rankBusinesses, readiness } from "@/lib/match";
import { useSoko } from "@/lib/store";
import { SECTORS } from "@/lib/types";

export default function IntelligencePage() {
  const { businesses, briefs } = useSoko();
  const elena = actors.find((actor) => actor.id === "elena");
  const honey = businesses.filter((business) => business.sector === "Honey & Apiculture");
  const sectors = SECTORS.map((sector) => {
    const rows = businesses.filter((business) => business.sector === sector);
    if (rows.length === 0) return null;
    const average = Math.round(rows.reduce((sum, business) => sum + readiness(business).score, 0) / rows.length);
    return { sector, count: rows.length, average };
  }).filter((row): row is { sector: (typeof SECTORS)[number]; count: number; average: number } => row !== null);

  return (
    <div>
      <PageIntro
        kicker="Market intelligence"
        title="Demand, supply, and the gap between them."
        lede="Aggregated so the chamber can steer programmes, event design and facilitation. A member’s documents appear here as status."
      />

      <Panel>
        <p className="text-[11px] uppercase tracking-[0.16em] text-brassink">A gap the chamber can act on</p>
        <h2 className="mt-2 font-display text-3xl">
          {elena?.org} wants {formatAmount(elena?.minMonthly ?? 0, "kg")} of organic, Fairtrade honey a month.
        </h2>
        <ul className="mt-4 divide-y divide-line">
          {honey.map((business) => (
            <li key={business.id} className="grid gap-1 py-3 text-sm sm:grid-cols-4">
              <span className="font-medium">{business.shortName}</span>
              <span>{formatAmount(capacityOf(business, "kg"), "kg")} / month</span>
              <span>Organic {certStatus(business, "Organic").replaceAll("-", " ")}</span>
              <span>Fairtrade {certStatus(business, "Fairtrade").replaceAll("-", " ")}</span>
            </li>
          ))}
        </ul>
        <p className="mt-2 text-sm leading-relaxed text-muted">
          Kitui Blossom can cover part of the brief today. Savanna Gold has neighbouring volume and a certification still underway.
          Isiolo Drylands should meet a mentor before they meet this buyer. None of the three should be left to find each other by walking a field.
        </p>
      </Panel>

      <div className="mt-4 grid gap-4 lg:grid-cols-2">
        <Panel>
          <h2 className="font-display text-2xl">Standing demand</h2>
          <ul className="mt-3 space-y-4">
            {actors.map((actor) => (
              <li key={actor.id} className="text-sm">
                <p className="font-medium">
                  {actor.org} · {kindLabel(actor.kind)}
                </p>
                <p className="text-muted">{actor.summary}</p>
              </li>
            ))}
          </ul>
        </Panel>
        <Panel>
          <h2 className="font-display text-2xl">Readiness by sector</h2>
          <ul className="mt-4 space-y-3">
            {sectors.map((row) => (
              <li key={row.sector}>
                <div className="mb-1 flex justify-between text-sm">
                  <span>
                    {row.sector} <span className="text-muted">· {row.count}</span>
                  </span>
                  <span>{row.average}</span>
                </div>
                <Meter value={row.average} />
              </li>
            ))}
          </ul>
        </Panel>
      </div>

      <h2 className="mb-3 mt-8 font-display text-3xl">Briefs filed from the outside desks</h2>
      {briefs.length === 0 ? (
        <p className="text-sm text-muted">None yet. When a buyer saves a brief, the best-fitting member appears here.</p>
      ) : (
        <div className="space-y-3">
          {briefs.map((item) => {
            const actor = actors.find((person) => person.id === item.actorId);
            const brief = parseBrief(item.text);
            const top = rankBusinesses(businesses, brief)[0];
            return (
              <Panel key={item.id}>
                <p className="text-xs text-muted">
                  {item.createdAt} · {actor?.person}, {actor?.org}
                </p>
                <p className="mt-2 text-sm leading-relaxed">{item.text}</p>
                {top ? (
                  <p className="mt-2 text-sm text-pine">
                    Closest member: {top.business.shortName} · {top.score} fit. {top.reasons[0]}
                  </p>
                ) : null}
              </Panel>
            );
          })}
        </div>
      )}
    </div>
  );
}

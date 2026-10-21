"use client";

import { useMemo, useState } from "react";
import { BusinessCard } from "@/components/records";
import { PageIntro, fieldClass, Pill } from "@/components/ui";
import { coverageLine, parseBrief, rankBusinesses, readiness, type Brief } from "@/lib/match";
import { useSoko } from "@/lib/store";
import { SECTORS } from "@/lib/types";

const certs = ["Organic", "Fairtrade", "GlobalG.A.P.", "HACCP", "Halal", "AGOA compliant", "KEBS"];

export default function DiscoverPage() {
  const { businesses, actor } = useSoko();
  const [text, setText] = useState("");
  const [sector, setSector] = useState("");
  const [market, setMarket] = useState("");
  const [cert, setCert] = useState("");
  const [intent, setIntent] = useState<Brief["intent"] | "">("");
  const [verifiedOnly, setVerifiedOnly] = useState(false);

  const brief = useMemo(
    () =>
      parseBrief(text, {
        ...(sector ? { sectors: [sector as (typeof SECTORS)[number]] } : {}),
        ...(market ? { markets: [market] } : {}),
        ...(cert ? { certifications: [cert] } : {}),
        ...(intent ? { intent } : {}),
      }),
    [text, sector, market, cert, intent],
  );

  const hasQuery = Boolean(text || sector || market || cert || intent);
  const ranked = useMemo(() => {
    const rows = rankBusinesses(businesses, brief).filter((row) =>
      verifiedOnly ? row.business.verified === "verified" : true,
    );
    if (!hasQuery) {
      return [...rows].sort((a, b) => readiness(b.business).score - readiness(a.business).score);
    }
    if (brief.sectors.length > 0) {
      return rows.filter((row) => brief.sectors.includes(row.business.sector));
    }
    return rows.filter((row) => row.score >= 30);
  }, [businesses, brief, verifiedOnly, hasQuery]);
  const cover = hasQuery ? coverageLine(ranked, brief) : null;

  return (
    <div>
      <PageIntro
        kicker={`${actor.person} · ${actor.org}`}
        title="Find the member who can actually supply it."
        lede={actor.summary}
      />
      <div className="rounded-3xl border border-line bg-paper p-4">
        <input
          className={fieldClass}
          value={text}
          placeholder="Try: organic honey for Europe, or macadamia with a cracking line"
          onChange={(event) => setText(event.target.value)}
        />
        <div className="mt-3 grid gap-2 sm:grid-cols-2 lg:grid-cols-4">
          <select className={fieldClass} value={sector} onChange={(event) => setSector(event.target.value)}>
            <option value="">Any sector</option>
            {SECTORS.map((item) => (
              <option key={item}>{item}</option>
            ))}
          </select>
          <select className={fieldClass} value={market} onChange={(event) => setMarket(event.target.value)}>
            <option value="">Any market</option>
            {["European Union", "United Kingdom", "United States", "Gulf", "COMESA", "China", "Domestic"].map((item) => (
              <option key={item}>{item}</option>
            ))}
          </select>
          <select className={fieldClass} value={cert} onChange={(event) => setCert(event.target.value)}>
            <option value="">Any standard</option>
            {certs.map((item) => (
              <option key={item}>{item}</option>
            ))}
          </select>
          <select className={fieldClass} value={intent} onChange={(event) => setIntent(event.target.value as Brief["intent"] | "")}>
            <option value="">Buy, invest or mentor</option>
            <option value="buy">Looking to buy</option>
            <option value="invest">Looking to invest</option>
            <option value="mentor">Looking to mentor</option>
          </select>
        </div>
        <label className="mt-3 flex items-center gap-2 text-sm">
          <input type="checkbox" checked={verifiedOnly} onChange={(event) => setVerifiedOnly(event.target.checked)} />
          Verified members only
        </label>
      </div>
      {cover ? <p className="mt-4 text-sm text-pine">{cover}</p> : null}
      {!hasQuery ? (
        <p className="mt-4 text-sm text-muted">
          <Pill tone="brass">Unranked</Pill> Add a requirement and the list reorders by fit, with the reasons beside each name.
        </p>
      ) : null}
      <div className="mt-4 space-y-4">
        {ranked.map((row) => (
          <BusinessCard
            key={row.business.id}
            business={row.business}
            href={`/market/business/${row.business.id}`}
            score={hasQuery ? row.score : undefined}
            reasons={hasQuery ? row.reasons : undefined}
          />
        ))}
      </div>
    </div>
  );
}

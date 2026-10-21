"use client";

import { useMemo, useState } from "react";
import { BusinessCard } from "@/components/records";
import { Button, PageIntro, Panel, fieldClass } from "@/components/ui";
import { exampleBriefs } from "@/lib/data";
import { coverageLine, parseBrief, rankBusinesses } from "@/lib/match";
import { useSoko } from "@/lib/store";

export default function AssistantPage() {
  const { businesses, actor, addBrief, briefs } = useSoko();
  const [text, setText] = useState(exampleBriefs[0]);
  const [saved, setSaved] = useState(false);
  const brief = useMemo(() => parseBrief(text), [text]);
  const ranked = useMemo(() => {
    const rows = rankBusinesses(businesses, brief);
    const focused = brief.sectors.length
      ? rows.filter((row) => brief.sectors.includes(row.business.sector))
      : rows.filter((row) => row.score >= 30);
    return focused.slice(0, 6);
  }, [businesses, brief]);
  const cover = coverageLine(ranked, brief);
  const already = briefs.some((item) => item.text === text.trim() && item.actorId === actor.id);

  return (
    <div>
      <PageIntro
        kicker="Match assistant"
        title="Write the requirement in a sentence."
        lede="The ranking uses sector, destination, certificates, volume and membership status, and it shows its working. A language model can sit on the same profiles later and answer freer questions. It should still be able to point at these reasons."
      />
      <Panel>
        <textarea className={fieldClass} rows={4} value={text} onChange={(event) => { setText(event.target.value); setSaved(false); }} />
        <div className="mt-3 flex flex-wrap gap-2">
          {exampleBriefs.map((example) => (
            <button
              key={example}
              type="button"
              className="rounded-full border border-line bg-white px-3 py-1 text-left text-xs text-muted"
              onClick={() => {
                setText(example);
                setSaved(false);
              }}
            >
              {example}
            </button>
          ))}
        </div>
        <div className="mt-4 flex flex-wrap items-center gap-3">
          <Button
            tone="brass"
            disabled={!text.trim() || already}
            onClick={() => {
              addBrief(text);
              setSaved(true);
            }}
          >
            {already ? "Already with the secretariat" : "Save this brief for KNCCI"}
          </Button>
          {saved ? <span className="text-sm text-canopy">Saved. It now appears on the intelligence desk.</span> : null}
        </div>
        <dl className="mt-4 grid gap-2 text-sm sm:grid-cols-3">
          <div className="rounded-2xl bg-cream px-3 py-2">
            <dt className="text-muted">Read as</dt>
            <dd className="capitalize">{brief.intent}</dd>
          </div>
          <div className="rounded-2xl bg-cream px-3 py-2">
            <dt className="text-muted">Sectors</dt>
            <dd>{brief.sectors.join(", ") || "Not detected"}</dd>
          </div>
          <div className="rounded-2xl bg-cream px-3 py-2">
            <dt className="text-muted">Standards and volume</dt>
            <dd>
              {brief.certifications.join(", ") || "None named"}
              {brief.minMonthly ? ` · ${brief.minMonthly.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ",")} ${brief.unit}` : ""}
            </dd>
          </div>
        </dl>
      </Panel>
      {cover ? <p className="mt-4 text-sm leading-relaxed text-pine">{cover}</p> : null}
      <div className="mt-4 space-y-4">
        {ranked.map((row) => (
          <BusinessCard
            key={row.business.id}
            business={row.business}
            href={`/market/business/${row.business.id}`}
            score={row.score}
            reasons={row.reasons}
          />
        ))}
      </div>
    </div>
  );
}

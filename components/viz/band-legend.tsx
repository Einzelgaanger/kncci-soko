"use client";

import { RISK_LABELS, RISK_ORDER, type RiskBand } from "@/lib/risk";

export function BandLegend({
  counts,
  kind = "place",
  active,
  onSelect,
}: {
  counts: Partial<Record<RiskBand, number>>;
  kind?: "place" | "industry";
  active?: RiskBand | null;
  onSelect?: (band: RiskBand | null) => void;
}) {
  return (
    <div className="band-legend" role="list">
      {RISK_ORDER.slice()
        .reverse()
        .map((band) => {
          const meta = RISK_LABELS[band];
          const label = kind === "industry" ? meta.industry : meta.place;
          const n = counts[band] ?? 0;
          const selected = active === band;
          return (
            <button
              key={band}
              type="button"
              role="listitem"
              className={`band-legend__row${selected ? " is-active" : ""}`}
              onClick={() => onSelect?.(selected ? null : band)}
              title={meta.line}
            >
              <span className="band-legend__swatch" style={{ background: meta.fill }} data-band={band} />
              <span className="band-legend__label">{label}</span>
              <span className="band-legend__count tabular-nums">{n}</span>
            </button>
          );
        })}
      <p className="band-legend__note text-xs text-muted mt-2">Gold marks a place or industry problem only. Hatch means not heard yet.</p>
    </div>
  );
}

export function ShareText({ n, N }: { n: number; N: number }) {
  const smallBase = N < 5;
  const pct = N > 0 ? Math.round((100 * n) / N) : null;
  return (
    <span className="share-text tabular-nums">
      {n} of {N}
      {!smallBase && pct != null ? ` (${pct}%)` : null}
      {smallBase && N > 0 ? <span className="chip chip-ink ml-1">small base</span> : null}
    </span>
  );
}

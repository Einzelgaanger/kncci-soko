"use client";

import dynamic from "next/dynamic";
import Link from "next/link";
import { BandLegend } from "@/components/viz/band-legend";
import { formatShare, RISK_LABELS, type RiskBand } from "@/lib/risk";

export interface MapPoint {
  id: string;
  name: string;
  speakers: number;
  members: number;
  hot: boolean;
  href?: string;
  selected?: boolean;
  band?: RiskBand;
  emptyFloor?: boolean;
  masked?: boolean;
  topIssue?: string | null;
  readingN?: number;
  readingNTotal?: number;
  tooltip?: string;
  kg?: number;
}

export type MapMode = "classic" | "risk" | "supply" | "heard" | "naming";

const LAYER_LABELS: Record<MapMode, string> = {
  classic: "Floor",
  risk: "Risk",
  supply: "Supply",
  heard: "Heard",
  naming: "Naming",
};

function pretty(value: string) {
  const text = value.replaceAll("_", " ");
  return text.charAt(0).toUpperCase() + text.slice(1);
}

const Canvas = dynamic(() => import("./kenya-map-canvas"), {
  ssr: false,
  loading: () => <div className="real-map__canvas map-loading">Loading the county map…</div>,
});

export function KenyaMap({
  points,
  mode = "classic",
  bandCounts,
  onBandFilter,
  bandFilter,
  legendKind = "place",
  layers,
  layer,
  onLayer,
  issueFilter,
  industryFilter,
  onIssue,
  onIndustry,
  issues = [],
  industries = [],
}: {
  points: MapPoint[];
  mode?: MapMode;
  bandCounts?: Partial<Record<RiskBand, number>>;
  onBandFilter?: (band: RiskBand | null) => void;
  bandFilter?: RiskBand | null;
  legendKind?: "place" | "industry";
  layers?: MapMode[];
  layer?: MapMode;
  onLayer?: (mode: MapMode) => void;
  issueFilter?: string;
  industryFilter?: string;
  onIssue?: (issue: string) => void;
  onIndustry?: (industry: string) => void;
  issues?: string[];
  industries?: string[];
}) {
  const active = layer ?? mode;
  const listed = points
    .slice()
    .filter((p) => active !== "risk" || !bandFilter || p.band === bandFilter)
    .sort((a, b) => {
      if (active === "supply") return (b.kg ?? 0) - (a.kg ?? 0) || a.name.localeCompare(b.name);
      if (active === "risk") {
        const order = ["place", "elevated", "mild", "watch", "none", "unheard"];
        return (
          order.indexOf(a.band ?? "unheard") - order.indexOf(b.band ?? "unheard") ||
          (b.readingN ?? 0) - (a.readingN ?? 0) ||
          a.name.localeCompare(b.name)
        );
      }
      return b.speakers - a.speakers || b.members - a.members || a.name.localeCompare(b.name);
    });

  return (
    <div className="floor-map-wrap">
      <div className="floor-map">
        {layers?.length ? (
          <div className="map-toolbar">
            <div className="seg" role="group" aria-label="Map layer">
              {layers.map((item) => (
                <button key={item} type="button" aria-pressed={item === active} onClick={() => onLayer?.(item)}>
                  {LAYER_LABELS[item]}
                </button>
              ))}
            </div>
            {issues.length && active === "risk" ? (
              <label className="map-filter">
                <span>Issue</span>
                <select value={issueFilter ?? ""} onChange={(e) => onIssue?.(e.target.value)}>
                  <option value="">All issues</option>
                  {issues.map((issue) => (
                    <option key={issue} value={issue}>{pretty(issue)}</option>
                  ))}
                </select>
              </label>
            ) : null}
            {industries.length && active === "risk" ? (
              <label className="map-filter">
                <span>Industry</span>
                <select value={industryFilter ?? ""} onChange={(e) => onIndustry?.(e.target.value)}>
                  <option value="">All industries</option>
                  {industries.map((industry) => (
                    <option key={industry} value={industry}>{pretty(industry)}</option>
                  ))}
                </select>
              </label>
            ) : null}
            {active === "risk" && (issueFilter || industryFilter || bandFilter) ? (
              <button
                type="button"
                className="linkish text-sm"
                onClick={() => {
                  onIssue?.("");
                  onIndustry?.("");
                  onBandFilter?.(null);
                }}
              >
                Clear filters
              </button>
            ) : null}
          </div>
        ) : null}
        <Canvas points={points} mode={active} />
        <div className="floor-map__side">
          {active === "risk" && bandCounts ? (
            <BandLegend counts={bandCounts} kind={legendKind} active={bandFilter} onSelect={onBandFilter} />
          ) : active === "supply" ? (
            <p className="map-side-note">Darker counties publish more monthly volume. Counties are listed by kg.</p>
          ) : active === "heard" ? (
            <p className="map-side-note">Darker counties have more speakers heard. Hatch means published but not heard yet.</p>
          ) : null}
          <div className="map-key">
            {listed.length === 0 ? <p className="map-side-note">No county in this band.</p> : null}
            {listed.slice(0, 24).map((point) => {
              const bandLabel = point.masked
                ? "Too few heard to show"
                : point.emptyFloor
                  ? "No members on the floor"
                  : point.band
                    ? RISK_LABELS[point.band].place
                    : null;
              const share =
                point.readingN != null && point.readingNTotal != null
                  ? formatShare(point.readingN, point.readingNTotal).text
                  : null;
              const value =
                active === "supply"
                  ? `${(point.kg ?? 0).toLocaleString("en-GB")} kg`
                  : active === "risk" && bandLabel
                    ? bandLabel
                    : active === "heard"
                      ? `${point.speakers} heard`
                      : point.speakers || point.members;
              const published = `${point.members} published`;
              const detail =
                active === "risk" && point.topIssue
                  ? `${pretty(point.topIssue)}${share ? ` · ${share}` : ""}`
                  : active === "classic" && point.speakers
                    ? `${point.speakers} speakers · ${published}`
                    : published;
              const line = (
                <>
                  <span className="map-key__name">{point.name}</span>
                  <strong>{value}</strong>
                  <span className="map-key__detail">{detail}</span>
                </>
              );
              return point.href ? (
                <Link key={point.id} href={point.href}>{line}</Link>
              ) : (
                <div key={point.id}>{line}</div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}

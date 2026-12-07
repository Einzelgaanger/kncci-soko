import { countyRows, type IssueCell } from "./atlas";
import { countyOf, PLACE_MIN_INDUSTRIES, PLACE_MIN_SHARE, PLACE_MIN_SPEAKERS, speakers } from "./hearing";
import type { Member, Place, Section } from "./types";

export type RiskBand = "unheard" | "none" | "watch" | "mild" | "elevated" | "place";
export const RISK_ORDER: RiskBand[] = ["unheard", "none", "watch", "mild", "elevated", "place"];

export const MIN_VOICES = 2;
export const MILD_SHARE = 0.25;

export const RISK_LABELS: Record<RiskBand, { place: string; industry: string; line: string; fill: string }> = {
  place: {
    place: "Place problem",
    industry: "Industry problem",
    line: "Three or more speakers, from two or more industries, and at least half of everyone heard named it.",
    fill: "#F0C419",
  },
  elevated: {
    place: "Elevated risk",
    industry: "Elevated risk",
    line: "Two of those three tests are met.",
    fill: "#3F6F55",
  },
  mild: {
    place: "Mild risk",
    industry: "Mild risk",
    line: "Two or more speakers named it, and one test is met or a quarter of the slice named it.",
    fill: "#8DB39A",
  },
  watch: {
    place: "Watch",
    industry: "Watch",
    line: "One speaker, or a small share of the slice.",
    fill: "#C5D9CB",
  },
  none: {
    place: "No signal",
    industry: "No signal",
    line: "Speakers were heard here; nobody named this.",
    fill: "#E3ECE5",
  },
  unheard: {
    place: "Not heard yet",
    industry: "Not heard yet",
    line: "Published businesses here; nobody heard yet.",
    fill: "#EEF2EE",
  },
};

export const LOGISTICS_ISSUES = ["roads", "refrigeration", "power", "storage", "water"] as const;

export interface Reading {
  n: number;
  N: number;
  spread: number;
}

export interface RuleState {
  id: "voices" | "spread" | "share";
  met: boolean;
  detail: string;
}

export interface CountyIssueRisk {
  countyId: string;
  countyName: string;
  issue: string;
  reading: Reading;
  band: RiskBand;
  rules: RuleState[];
  met: number;
  industries: string[];
  numerIds: string[];
  speakersHeard: number;
  published: number;
  notHeard: number;
  masked?: boolean;
}

export interface CountyRiskRollup {
  countyId: string;
  countyName: string;
  band: RiskBand;
  topIssue: string | null;
  reading: Reading;
  rules: RuleState[];
  industries: string[];
  speakersHeard: number;
  published: number;
  notHeard: number;
  masked?: boolean;
  emptyFloor?: boolean;
}

export function rulesFor(r: Reading, kind: "place" | "industry" = "place"): RuleState[] {
  return [
    { id: "voices", met: r.n >= PLACE_MIN_SPEAKERS, detail: `${r.n} speakers; ${PLACE_MIN_SPEAKERS} needed` },
    {
      id: "spread",
      met: r.spread >= PLACE_MIN_INDUSTRIES,
      detail: `${r.spread} ${kind === "place" ? "industries" : "counties"}; ${PLACE_MIN_INDUSTRIES} needed`,
    },
    { id: "share", met: r.N > 0 && r.n / r.N >= PLACE_MIN_SHARE, detail: `${r.n} of ${r.N} heard; half needed` },
  ];
}

export function bandFor(r: Reading, kind: "place" | "industry" = "place") {
  if (r.N === 0) return { band: "unheard" as const, rules: [] as RuleState[], met: 0 };
  const rules = rulesFor(r, kind);
  const met = rules.filter((x) => x.met).length;
  if (r.n === 0) return { band: "none" as const, rules, met };
  if (met === 3) return { band: "place" as const, rules, met };
  if (met === 2) return { band: "elevated" as const, rules, met };
  if (r.n >= MIN_VOICES && (met === 1 || r.n / r.N >= MILD_SHARE)) return { band: "mild" as const, rules, met };
  return { band: "watch" as const, rules, met };
}

export function formatShare(n: number, N: number) {
  const smallBase = N < 5;
  const pct = N > 0 ? Math.round((100 * n) / N) : null;
  return {
    text: smallBase ? `${n} of ${N}` : `${n} of ${N} (${pct}%)`,
    pct: smallBase ? null : pct,
    smallBase,
  };
}

function cellIndustries(cell: IssueCell & { industries?: string[] }, sections: Section[], countyId: string, gazetteer: Place[]) {
  if (cell.industries?.length) return cell.industries;
  const ids = new Set(cell.numerIds);
  return [
    ...new Set(
      sections
        .filter(
          (section) =>
            section.type === "complaint" &&
            section.issue === cell.issue &&
            ids.has(section.speakerId) &&
            countyOf(section.placeId, gazetteer) === countyId,
        )
        .map((section) => section.industry),
    ),
  ].sort();
}

export function countyRisk(
  sections: Section[],
  gazetteer: Place[],
  members: Member[],
  opts?: { issue?: string; industry?: string; viewerCounty?: string; minCell?: number },
): { cells: CountyIssueRisk[]; counties: CountyRiskRollup[]; bandCounts: Record<RiskBand, number> } {
  const issues = opts?.issue
    ? [opts.issue]
    : [...new Set(sections.filter((s) => s.type === "complaint" && s.issue).map((s) => s.issue!))].sort();
  const filtered =
    opts?.industry
      ? sections.filter((section) => section.industry === opts.industry)
      : sections;
  const rows = countyRows(filtered, gazetteer, issues);
  const publishedByCounty = new Map<string, number>();
  members.forEach((member) => {
    if (!member.published || member.held) return;
    const id = countyOf(member.placeId, gazetteer);
    publishedByCounty.set(id, (publishedByCounty.get(id) ?? 0) + 1);
  });
  const heardByCounty = new Map<string, Set<string>>();
  sections.forEach((section) => {
    const id = countyOf(section.placeId, gazetteer);
    const bag = heardByCounty.get(id) ?? new Set<string>();
    bag.add(section.speakerId);
    heardByCounty.set(id, bag);
  });

  const cells: CountyIssueRisk[] = [];
  rows.forEach((row) => {
    row.cells.forEach((cell) => {
      const industries = opts?.industry ? [opts.industry] : cellIndustries(cell, filtered, row.id, gazetteer);
      const reading: Reading = {
        n: cell.n,
        N: cell.N,
        spread: opts?.industry ? 1 : industries.length,
      };
      const graded = bandFor(reading, "place");
      const published = publishedByCounty.get(row.id) ?? 0;
      const speakersHeard = heardByCounty.get(row.id)?.size ?? cell.N;
      const notHeard = Math.max(0, published - speakersHeard);
      const outside = opts?.viewerCounty && opts.viewerCounty !== row.id;
      const tooFew = outside && speakersHeard < (opts.minCell ?? 3);
      cells.push({
        countyId: row.id,
        countyName: row.label,
        issue: cell.issue,
        reading,
        band: tooFew ? "unheard" : graded.band,
        rules: graded.rules,
        met: graded.met,
        industries,
        numerIds: tooFew ? [] : cell.numerIds,
        speakersHeard,
        published,
        notHeard,
        masked: tooFew || undefined,
      });
    });
  });

  const byCounty = new Map<string, CountyIssueRisk[]>();
  cells.forEach((cell) => {
    const bag = byCounty.get(cell.countyId) ?? [];
    bag.push(cell);
    byCounty.set(cell.countyId, bag);
  });

  const counties: CountyRiskRollup[] = [];
  const allCountyIds = new Set([...publishedByCounty.keys(), ...heardByCounty.keys(), ...byCounty.keys()]);
  gazetteer.filter((p) => p.level === "county").forEach((place) => allCountyIds.add(place.id));

  allCountyIds.forEach((countyId) => {
    const name = gazetteer.find((p) => p.id === countyId)?.name ?? countyId;
    const published = publishedByCounty.get(countyId) ?? 0;
    const speakersHeard = heardByCounty.get(countyId)?.size ?? 0;
    const notHeard = Math.max(0, published - speakersHeard);
    const outside = opts?.viewerCounty && opts.viewerCounty !== countyId;
    const tooFew = outside && speakersHeard > 0 && speakersHeard < (opts.minCell ?? 3);
    const list = byCounty.get(countyId) ?? [];

    if (published === 0 && speakersHeard === 0) {
      counties.push({
        countyId,
        countyName: name,
        band: "unheard",
        topIssue: null,
        reading: { n: 0, N: 0, spread: 0 },
        rules: [],
        industries: [],
        speakersHeard: 0,
        published: 0,
        notHeard: 0,
        emptyFloor: true,
      });
      return;
    }

    if (speakersHeard === 0) {
      counties.push({
        countyId,
        countyName: name,
        band: "unheard",
        topIssue: null,
        reading: { n: 0, N: 0, spread: 0 },
        rules: [],
        industries: [],
        speakersHeard: 0,
        published,
        notHeard,
        masked: tooFew || undefined,
      });
      return;
    }

    if (tooFew) {
      counties.push({
        countyId,
        countyName: name,
        band: "unheard",
        topIssue: null,
        reading: { n: 0, N: speakersHeard, spread: 0 },
        rules: [],
        industries: [],
        speakersHeard,
        published,
        notHeard,
        masked: true,
      });
      return;
    }

    const ranked = list
      .slice()
      .sort(
        (a, b) =>
          RISK_ORDER.indexOf(b.band) - RISK_ORDER.indexOf(a.band) ||
          b.reading.n / Math.max(1, b.reading.N) - a.reading.n / Math.max(1, a.reading.N) ||
          b.reading.n - a.reading.n ||
          a.issue.localeCompare(b.issue),
      );
    const top = ranked[0];
    if (!top || (opts?.issue && top.issue !== opts.issue && top.reading.n === 0)) {
      counties.push({
        countyId,
        countyName: name,
        band: "none",
        topIssue: opts?.issue ?? null,
        reading: { n: 0, N: speakersHeard, spread: 0 },
        rules: rulesFor({ n: 0, N: speakersHeard, spread: 0 }),
        industries: [],
        speakersHeard,
        published,
        notHeard,
      });
      return;
    }
    counties.push({
      countyId,
      countyName: name,
      band: top.band,
      topIssue: top.issue,
      reading: top.reading,
      rules: top.rules,
      industries: top.industries,
      speakersHeard,
      published,
      notHeard,
    });
  });

  counties.sort(
    (a, b) =>
      RISK_ORDER.indexOf(b.band) - RISK_ORDER.indexOf(a.band) ||
      b.reading.n - a.reading.n ||
      a.countyName.localeCompare(b.countyName),
  );

  const bandCounts = Object.fromEntries(RISK_ORDER.map((band) => [band, 0])) as Record<RiskBand, number>;
  counties.forEach((row) => {
    if (row.emptyFloor) return;
    bandCounts[row.band] += 1;
  });

  return { cells, counties, bandCounts };
}

export function industryReadings(sections: Section[], gazetteer: Place[], o?: { round?: string }) {
  const filtered = o?.round
    ? sections.filter((section) => {
        // round lives on recordings; sections without a round pass when no rounds exist
        return true;
      })
    : sections;
  const industries = [...new Set(filtered.map((s) => s.industry))].sort();
  const issues = [...new Set(filtered.filter((s) => s.type === "complaint" && s.issue).map((s) => s.issue!))].sort();
  const out: {
    industry: string;
    issue: string;
    reading: Reading;
    band: RiskBand;
    rules: RuleState[];
    overlap: { county: string; speakers: number }[];
    numerIds: string[];
  }[] = [];

  const placeProblems = new Set(
    countyRisk(filtered, gazetteer, []).cells.filter((c) => c.band === "place").map((c) => `${c.countyId}|${c.issue}`),
  );

  industries.forEach((industry) => {
    const denom = speakers(filtered, (section) => section.industry === industry);
    issues.forEach((issue) => {
      const hit = new Set<string>();
      const byCounty = new Map<string, Set<string>>();
      filtered.forEach((section) => {
        if (section.type !== "complaint" || section.issue !== issue || section.industry !== industry) return;
        hit.add(section.speakerId);
        const county = countyOf(section.placeId, gazetteer);
        const bag = byCounty.get(county) ?? new Set<string>();
        bag.add(section.speakerId);
        byCounty.set(county, bag);
      });
      const reading: Reading = { n: hit.size, N: denom.size, spread: byCounty.size };
      const graded = bandFor(reading, "industry");
      const overlap = [...byCounty.entries()]
        .filter(([county]) => placeProblems.has(`${county}|${issue}`))
        .map(([county, ids]) => ({ county, speakers: ids.size }))
        .sort((a, b) => b.speakers - a.speakers || a.county.localeCompare(b.county));
      out.push({
        industry,
        issue,
        reading,
        band: graded.band,
        rules: graded.rules,
        overlap,
        numerIds: [...hit].sort(),
      });
    });
  });

  return out.sort(
    (a, b) =>
      RISK_ORDER.indexOf(b.band) - RISK_ORDER.indexOf(a.band) ||
      b.reading.n - a.reading.n ||
      a.industry.localeCompare(b.industry) ||
      a.issue.localeCompare(b.issue),
  );
}

export function logisticsFlags(
  risk: CountyRiskRollup[],
  cells: CountyIssueRisk[],
  shareLogisticsFlags = true,
): { county: string; issues: string[] }[] {
  if (!shareLogisticsFlags) return [];
  const byCounty = new Map<string, Set<string>>();
  cells.forEach((cell) => {
    if (cell.band !== "place") return;
    if (!(LOGISTICS_ISSUES as readonly string[]).includes(cell.issue)) return;
    const bag = byCounty.get(cell.countyId) ?? new Set<string>();
    bag.add(cell.issue);
    byCounty.set(cell.countyId, bag);
  });
  return [...byCounty.entries()]
    .map(([county, issues]) => ({ county, issues: [...issues].sort() }))
    .sort((a, b) => a.county.localeCompare(b.county));
}

export function bandFill(band: RiskBand, emptyFloor?: boolean) {
  if (emptyFloor) return { fill: "#F7F8F6", hatch: false as const, dashed: true as const };
  if (band === "unheard") return { fill: RISK_LABELS.unheard.fill, hatch: true as const, dashed: false as const };
  return { fill: RISK_LABELS[band].fill, hatch: false as const, dashed: false as const };
}

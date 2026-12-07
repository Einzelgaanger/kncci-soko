import { complaintSpeakers, countyOf, dominantIssue, fraction, inCounty, placeTest, speakers } from "./hearing";
import type { Place, Section } from "./types";

export interface IssueCell {
  issue: string;
  n: number;
  N: number;
  share: number;
  numerIds: string[];
  label: string;
  industries?: string[];
}

export interface AtlasRow {
  id: string;
  label: string;
  speakerIds: string[];
  cells: IssueCell[];
}

export interface RuleLine {
  label: string;
  detail: string;
  pass: boolean;
}

export interface PlaceReading {
  countyId: string;
  countyName: string;
  issue: string;
  label: string;
  numerIds: string[];
  industries: string[];
  rules: RuleLine[];
  placeProblem: boolean;
}

function issueSpeakers(sections: Section[], issue: string, filter?: (section: Section) => boolean) {
  return complaintSpeakers(sections, issue, filter);
}

export function issueIndex(sections: Section[]) {
  const all = speakers(sections, () => true);
  const counts = new Map<string, Set<string>>();
  sections.forEach((section) => {
    if (section.type !== "complaint" || !section.issue) return;
    const bag = counts.get(section.issue) ?? new Set<string>();
    bag.add(section.speakerId);
    counts.set(section.issue, bag);
  });
  return [...counts.entries()]
    .map(([issue, ids]) => {
      const cell = fraction(ids, all);
      return { issue, ...cell, share: cell.N ? cell.n / cell.N : 0 };
    })
    .sort((a, b) => b.n - a.n || a.issue.localeCompare(b.issue));
}

function cellFor(sections: Section[], issue: string, denom: Set<string>, filter?: (section: Section) => boolean): IssueCell {
  const hit = filter ? issueSpeakers(sections, issue, filter) : issueSpeakers(sections, issue);
  const row = fraction(hit, denom);
  const industries = [
    ...new Set(
      sections
        .filter(
          (section) =>
            section.type === "complaint" &&
            section.issue === issue &&
            hit.has(section.speakerId) &&
            (!filter || filter(section)),
        )
        .map((section) => section.industry),
    ),
  ].sort();
  return {
    issue,
    n: row.n,
    N: row.N,
    share: row.N ? row.n / row.N : 0,
    numerIds: row.numerIds,
    label: row.label,
    industries,
  };
}

export function countyRows(sections: Section[], gazetteer: Place[], issues: string[]): AtlasRow[] {
  const ids = [...new Set(sections.map((section) => countyOf(section.placeId, gazetteer)))];
  return ids
    .map((id) => {
      const denom = speakers(sections, (section) => inCounty(section, id, gazetteer));
      const filter = (section: Section) => inCounty(section, id, gazetteer);
      return {
        id,
        label: gazetteer.find((place) => place.id === id)?.name ?? id,
        speakerIds: [...denom].sort(),
        cells: issues.map((issue) => cellFor(sections, issue, denom, filter)),
      };
    })
    .filter((row) => row.speakerIds.length > 0)
    .sort((a, b) => b.speakerIds.length - a.speakerIds.length || a.label.localeCompare(b.label));
}

export function industryRows(sections: Section[], issues: string[]): AtlasRow[] {
  const ids = [...new Set(sections.map((section) => section.industry))];
  return ids
    .map((id) => {
      const denom = speakers(sections, (section) => section.industry === id);
      const filter = (section: Section) => section.industry === id;
      return {
        id,
        label: id,
        speakerIds: [...denom].sort(),
        cells: issues.map((issue) => cellFor(sections, issue, denom, filter)),
      };
    })
    .filter((row) => row.speakerIds.length > 0)
    .sort((a, b) => b.speakerIds.length - a.speakerIds.length || a.label.localeCompare(b.label));
}

/** Speakers who named the market, joined to an issue they raised in any section. */
export function marketRows(sections: Section[], issues: string[]): AtlasRow[] {
  const ids = [...new Set(sections.map((section) => section.market).filter((market): market is NonNullable<typeof market> => Boolean(market)))];
  return ids
    .map((id) => {
      const denom = speakers(sections, (section) => section.market === id);
      return {
        id,
        label: id,
        speakerIds: [...denom].sort(),
        cells: issues.map((issue) => cellFor(sections, issue, denom)),
      };
    })
    .sort((a, b) => b.speakerIds.length - a.speakerIds.length || a.label.localeCompare(b.label));
}

export function localityRows(sections: Section[], gazetteer: Place[], countyId: string, issues: string[]): AtlasRow[] {
  const ids = [...new Set(sections.filter((section) => inCounty(section, countyId, gazetteer)).map((section) => section.placeId))];
  return ids
    .map((id) => {
      const denom = speakers(sections, (section) => section.placeId === id);
      const filter = (section: Section) => section.placeId === id;
      return {
        id,
        label: gazetteer.find((place) => place.id === id)?.name ?? id,
        speakerIds: [...denom].sort(),
        cells: issues.map((issue) => cellFor(sections, issue, denom, filter)),
      };
    })
    .filter((row) => row.speakerIds.length > 0)
    .sort((a, b) => b.speakerIds.length - a.speakerIds.length || a.label.localeCompare(b.label));
}

export function placeReadings(sections: Section[], gazetteer: Place[]): PlaceReading[] {
  const counties = [...new Set(sections.map((section) => countyOf(section.placeId, gazetteer)))];
  const readings: PlaceReading[] = [];
  counties.forEach((countyId) => {
    const top = dominantIssue(sections, (section) => inCounty(section, countyId, gazetteer));
    top.issues.forEach((issue) => {
      const denom = speakers(sections, (section) => inCounty(section, countyId, gazetteer));
      const hit = complaintSpeakers(sections, issue, (section) => inCounty(section, countyId, gazetteer));
      const row = fraction(hit, denom);
      const industries = [...new Set(sections.filter((section) => section.type === "complaint" && section.issue === issue && inCounty(section, countyId, gazetteer)).map((section) => section.industry))].sort();
      const share = row.N ? row.n / row.N : 0;
      readings.push({
        countyId,
        countyName: gazetteer.find((place) => place.id === countyId)?.name ?? countyId,
        issue,
        label: row.label,
        numerIds: row.numerIds,
        industries,
        rules: [
          { label: "At least 3 speakers", detail: `${row.n} ${row.n === 1 ? "speaker" : "speakers"}`, pass: row.n >= 3 },
          { label: "At least 2 industries", detail: industries.join(", ") || "none yet", pass: industries.length >= 2 },
          { label: "At least half the county", detail: row.label, pass: row.N > 0 && share >= 0.5 },
        ],
        placeProblem: placeTest(sections, gazetteer, countyId, issue),
      });
    });
  });
  return readings.sort((a, b) => Number(b.placeProblem) - Number(a.placeProblem) || b.numerIds.length - a.numerIds.length);
}

export function corpusShape(sections: Section[]) {
  const types = ["identity", "fact", "complaint", "ask"] as const;
  return {
    sections: sections.length,
    speakers: speakers(sections, () => true).size,
    byType: types.map((type) => ({
      type,
      sections: sections.filter((section) => section.type === type).length,
      speakers: speakers(sections, (section) => section.type === type).size,
    })),
  };
}

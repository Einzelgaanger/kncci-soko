import type { Place, Section } from "./types";

export interface Fraction {
  n: number;
  N: number;
  numerIds: string[];
  denomIds: string[];
  label: string;
}

export function countyOf(placeId: string, gazetteer: Place[]): string {
  let current = gazetteer.find((place) => place.id === placeId);
  const guard = new Set<string>();
  while (current && current.level !== "county" && current.parent && !guard.has(current.id)) {
    guard.add(current.id);
    current = gazetteer.find((place) => place.id === current!.parent);
  }
  return current?.id ?? placeId;
}

export function speakers(sections: Section[], filter: (section: Section) => boolean): Set<string> {
  const ids = new Set<string>();
  sections.forEach((section) => {
    if (filter(section)) ids.add(section.speakerId);
  });
  return ids;
}

export function complaintSpeakers(
  sections: Section[],
  issue: string,
  filter?: (section: Section) => boolean,
): Set<string> {
  const seen = new Set<string>();
  sections.forEach((section) => {
    if (section.type !== "complaint" || section.issue !== issue) return;
    if (filter && !filter(section)) return;
    seen.add(`${section.speakerId}|${section.issue}|${section.placeId}`);
  });
  const speakers = new Set<string>();
  seen.forEach((key) => speakers.add(key.split("|")[0]));
  return speakers;
}

export function fraction(numer: Set<string>, denom: Set<string>): Fraction {
  const numerIds = [...numer].filter((id) => denom.has(id)).sort();
  const denomIds = [...denom].sort();
  return { n: numerIds.length, N: denomIds.length, numerIds, denomIds, label: `${numerIds.length} of ${denomIds.length}` };
}

export function inCounty(section: Section, countyId: string, gazetteer: Place[]) {
  return countyOf(section.placeId, gazetteer) === countyId;
}

export function honeySpeakers(sections: Section[]) {
  return speakers(sections, (section) => section.industry === "honey");
}

export function dominantIssue(sections: Section[], slice: (section: Section) => boolean) {
  const counts = new Map<string, Set<string>>();
  sections.forEach((section) => {
    if (section.type !== "complaint" || !section.issue || !slice(section)) return;
    const bag = counts.get(section.issue) ?? new Set<string>();
    bag.add(section.speakerId);
    counts.set(section.issue, bag);
  });
  let best = 0;
  counts.forEach((ids) => {
    if (ids.size > best) best = ids.size;
  });
  const issues = [...counts.entries()].filter(([, ids]) => ids.size === best).map(([issue]) => issue);
  return { issues, count: best };
}

/** Place-test thresholds. Bands in lib/risk.ts reuse these; placeTest itself is unchanged. */
export const PLACE_MIN_SPEAKERS = 3;
export const PLACE_MIN_INDUSTRIES = 2;
export const PLACE_MIN_SHARE = 0.5;

export function placeTest(
  sections: Section[],
  gazetteer: Place[],
  countyId: string,
  issue: string,
) {
  const placeSpeakers = speakers(sections, (section) => inCounty(section, countyId, gazetteer));
  const hit = complaintSpeakers(sections, issue, (section) => inCounty(section, countyId, gazetteer));
  const industries = new Set(
    sections.filter((section) => section.type === "complaint" && section.issue === issue && inCounty(section, countyId, gazetteer)).map((section) => section.industry),
  );
  return hit.size >= PLACE_MIN_SPEAKERS && industries.size >= PLACE_MIN_INDUSTRIES && placeSpeakers.size > 0 && hit.size / placeSpeakers.size >= PLACE_MIN_SHARE;
}

export function hearingReport(sections: Section[], gazetteer: Place[]) {
  const honey = honeySpeakers(sections);
  const machakosHoney = speakers(sections, (section) => section.industry === "honey" && inCounty(section, "machakos", gazetteer));
  const europeHoney = speakers(sections, (section) => section.industry === "honey" && section.market === "europe");
  const certHoney = new Set<string>();
  honey.forEach((id) => {
    const open = sections.some(
      (section) =>
        section.speakerId === id &&
        section.type === "complaint" &&
        (section.issue === "certification" || section.issue === "export_documents"),
    );
    if (open) certHoney.add(id);
  });
  const europeBlocked = new Set([...europeHoney].filter((id) => certHoney.has(id)));
  const all = speakers(sections, () => true);
  const roads = complaintSpeakers(sections, "roads");
  const domestic = speakers(sections, (section) => section.market === "domestic");
  const domesticRoads = new Set([...domestic].filter((id) => roads.has(id)));
  const baringo = speakers(sections, (section) => inCounty(section, "baringo", gazetteer));
  const baringoRoads = complaintSpeakers(sections, "roads", (section) => inCounty(section, "baringo", gazetteer));
  const baringoIndustries = new Set(
    sections
      .filter((section) => section.type === "complaint" && section.issue === "roads" && inCounty(section, "baringo", gazetteer))
      .map((section) => section.industry),
  );
  const kabarnet = speakers(sections, (section) => section.placeId === "baringo.kabarnet");
  const kabarnetRoads = complaintSpeakers(sections, "roads", (section) => section.placeId === "baringo.kabarnet");
  const kisumu = speakers(sections, (section) => inCounty(section, "kisumu", gazetteer));
  const cold = complaintSpeakers(sections, "refrigeration", (section) => inCounty(section, "kisumu", gazetteer));
  const gulfCold = [...cold].filter((id) => sections.some((section) => section.speakerId === id && section.market === "gulf"));
  return {
    honey,
    machakosRoads: fraction(complaintSpeakers(sections, "roads", (section) => section.industry === "honey" && inCounty(section, "machakos", gazetteer)), machakosHoney),
    honeyRoads: fraction(complaintSpeakers(sections, "roads", (section) => section.industry === "honey"), honey),
    certHoney: fraction(certHoney, honey),
    europeHoney,
    europeBlocked: fraction(europeBlocked, europeHoney),
    baringoRoads: fraction(baringoRoads, baringo),
    baringoIndustries,
    kabarnetRoads: fraction(kabarnetRoads, kabarnet),
    kisumuCold: fraction(cold, kisumu),
    gulfCold,
    nationalRoads: fraction(roads, all),
    domestic,
    domesticRoads,
    complaints: sections.filter((section) => section.type === "complaint").length,
    asks: sections.filter((section) => section.type === "ask").length,
    sections: sections.length,
  };
}

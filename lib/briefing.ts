import { corpusShape, industryRows, issueIndex, marketRows, placeReadings } from "./atlas";
import { countyOf, hearingReport } from "./hearing";
import { countyRisk, formatShare, industryReadings, RISK_LABELS } from "./risk";
import type { Seed } from "./types";

const MARKET_LABELS: Record<string, string> = { eac: "EAC", comesa: "COMESA", no_buyer: "No buyer named" };

function capital(value: string) {
  const text = value.replaceAll("_", " ");
  return text.charAt(0).toUpperCase() + text.slice(1);
}

export interface BriefingLine {
  kind: "place" | "elevated" | "industry" | "market" | "corpus" | "consequence" | "unused";
  text: string;
  publishable: boolean;
}

export function assembleBriefing(
  state: Seed,
  filter: { county?: string; industry?: string; market?: string; round?: string } = {},
): { title: string; lines: BriefingLine[]; filter: Record<string, string> } {
  const sections = state.sections.filter((section) => {
    if (filter.county && countyOf(section.placeId, state.gazetteer) !== filter.county) return false;
    if (filter.industry && section.industry !== filter.industry) return false;
    if (filter.market && section.market !== filter.market) return false;
    return true;
  });

  const lines: BriefingLine[] = [];
  const shape = corpusShape(sections);
  lines.push({
    kind: "corpus",
    text: `${shape.speakers} speakers heard · ${shape.sections} sections: identity ${shape.byType.find((r) => r.type === "identity")?.sections ?? 0} · fact ${shape.byType.find((r) => r.type === "fact")?.sections ?? 0} · complaint ${shape.byType.find((r) => r.type === "complaint")?.sections ?? 0} · ask ${shape.byType.find((r) => r.type === "ask")?.sections ?? 0}. A complaint counts once per speaker.`,
    publishable: true,
  });

  const readings = placeReadings(sections, state.gazetteer);
  readings
    .filter((row) => row.placeProblem)
    .slice(0, 6)
    .forEach((row) => {
      lines.push({
        kind: "place",
        text: `${row.countyName}: ${row.issue.replaceAll("_", " ")} is a place problem — ${row.label} speakers across ${row.industries.join(", ") || "one industry"}.`,
        publishable: row.numerIds.length >= 3,
      });
    });

  const { cells } = countyRisk(sections, state.gazetteer, state.members);
  cells
    .filter((cell) => cell.band === "elevated")
    .slice(0, 4)
    .forEach((cell) => {
      const open = cell.rules
        .filter((r) => !r.met)
        .map((r) => r.detail)
        .join("; ");
      lines.push({
        kind: "elevated",
        text: `${cell.countyName}: elevated risk on ${cell.issue.replaceAll("_", " ")} — ${formatShare(cell.reading.n, cell.reading.N).text}. Still open: ${open || "none"}.`,
        publishable: cell.reading.n >= 3,
      });
    });

  industryReadings(sections, state.gazetteer)
    .filter((row) => row.band === "place")
    .slice(0, 4)
    .forEach((row) => {
      const overlapCounty = row.overlap[0]
        ? state.gazetteer.find((place) => place.id === row.overlap[0].county)?.name ?? row.overlap[0].county
        : "";
      const overlap =
        row.overlap.length > 0
          ? ` ${row.overlap[0].speakers} of these speakers sit in ${overlapCounty}, where the same issue is a place problem.`
          : "";
      lines.push({
        kind: "industry",
        text: `${capital(row.industry)}: ${RISK_LABELS.place.industry.toLowerCase()} on ${row.issue.replaceAll("_", " ")} — ${formatShare(row.reading.n, row.reading.N).text} across ${row.reading.spread} ${row.reading.spread === 1 ? "county" : "counties"}.${overlap}`,
        publishable: row.reading.n >= 3,
      });
    });

  const issues = issueIndex(sections).map((row) => row.issue);
  marketRows(sections, issues)
    .flatMap((row) => row.cells.filter((cell) => cell.n >= 3).map((cell) => ({ market: row.label, cell })))
    .slice(0, 4)
    .forEach(({ market, cell }) => {
      lines.push({
        kind: "market",
        text: `${MARKET_LABELS[market] ?? capital(market)} market: ${cell.issue.replaceAll("_", " ")} named by ${cell.label} speakers who named this market.`,
        publishable: true,
      });
    });

  const linked = sections.filter((section) => section.linkedSectionId).length;
  if (linked) {
    lines.push({
      kind: "consequence",
      text:
        linked === 1
          ? "1 consequence section is counted under its cause and does not add a second issue vote."
          : `${linked} consequence sections are counted under their cause and do not add a second issue vote.`,
      publishable: true,
    });
  }

  const unused = state.issueCodes.filter((code) => !sections.some((section) => section.issue === code));
  if (unused.length) {
    lines.push({
      kind: "unused",
      text: `Not yet raised in this filter: ${unused.map((code) => code.replaceAll("_", " ")).join(", ")}.`,
      publishable: false,
    });
  }

  const titleParts = ["Hearing briefing"];
  if (filter.county) titleParts.push(state.gazetteer.find((p) => p.id === filter.county)?.name ?? filter.county);
  if (filter.industry) titleParts.push(filter.industry);
  if (filter.market) titleParts.push(filter.market);

  return {
    title: titleParts.join(" · "),
    lines,
    filter: Object.fromEntries(Object.entries(filter).filter(([, v]) => v)) as Record<string, string>,
  };
}

export function marketCallouts(state: Seed) {
  const report = hearingReport(state.sections, state.gazetteer);
  const out: string[] = [];
  if (report.europeBlocked.N > 0) {
    out.push(`Europe-facing honey: certification or export documents block ${report.europeBlocked.label} of those speakers.`);
  }
  if (report.gulfCold.length) {
    out.push(`${report.gulfCold.length} of the Kisumu refrigeration speakers also name the Gulf.`);
  }
  void industryRows;
  return out;
}

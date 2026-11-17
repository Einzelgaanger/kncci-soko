import type { Member, Requirement } from "./types";

export function readinessStage(member: Member): 0 | 1 | 2 {
  if (!member.documents.some((document) => document.status === "verified")) return 0;
  const haccp = member.documents.some((document) => document.type === "HACCP" && document.status === "verified");
  const exportFacing = member.targetMarkets.some((market) => market !== "domestic") || member.exportExperience.length > 0;
  if (haccp && exportFacing) return 2;
  return 1;
}

export function stageThree(member: Member, requirement: Requirement) {
  return readinessStage(member) === 2 && requirement.certificates.every((name) => certWeight(member, name) === 1);
}

export function gated(member: Member) {
  return readinessStage(member) === 0 || member.kncciFlag === "mentoring_route";
}

function certWeight(member: Member, name: string) {
  const document = member.documents.find((item) => item.type.toLowerCase() === name.toLowerCase());
  if (!document) return 0;
  if (document.status === "verified") return 1;
  if (document.status === "submitted") return 0.5;
  if (document.status === "in_progress") return 0.25;
  return 0;
}

export function offeredVolume(member: Member) {
  return member.products[0]?.monthlyVolume ?? 0;
}

export function scoreBusiness(member: Member, requirement: Requirement) {
  const reasons: string[] = [];
  let score = 0;
  const family = member.sector === requirement.productFamily || member.products.some((product) => product.name.toLowerCase().includes(requirement.productFamily));
  if (!family) return { score: 0, reasons: ["Different product family."], gated: gated(member), stage: readinessStage(member) };
  score += 20;
  reasons.push(`Product family matches ${requirement.productFamily}.`);

  const weights = requirement.certificates.map((name) => certWeight(member, name));
  const certPoints = weights.length ? Math.round((40 * weights.reduce((sum: number, weight) => sum + weight, 0)) / weights.length) : 0;
  score += certPoints;
  requirement.certificates.forEach((name) => {
    const document = member.documents.find((item) => item.type.toLowerCase() === name.toLowerCase());
    reasons.push(`${name} ${document?.status.replaceAll("_", " ") ?? "not on file"}.`);
  });

  const offered = offeredVolume(member);
  const volumePoints = Math.round(20 * Math.min(1, offered / Math.max(1, requirement.monthlyVolume)));
  score += volumePoints;
  reasons.push(`About ${offered} ${requirement.unit} a month covers ${Math.round((offered / requirement.monthlyVolume) * 100)}% of ${requirement.monthlyVolume} ${requirement.unit} alone.`);

  if (member.verified) {
    score += 5;
    reasons.push("Verified member.");
  }
  const stage = readinessStage(member);
  if (stage >= 2) {
    score += 5;
    reasons.push("Export readiness stage 2.");
  }

  const months = member.products[0]?.seasonMonths.length ?? 0;
  if (member.sector === "honey" || (requirement.months === "year-round" && months >= 6)) {
    score += 10;
    reasons.push("Season covers the requirement.");
  }

  if (gated(member)) reasons.push("KNCCI is supporting this business through mentorship. Not available for export introductions.");
  return { score, reasons, gated: gated(member), stage };
}

export function rankFor(members: Member[], requirement: Requirement) {
  return members
    .map((member) => ({ member, ...scoreBusiness(member, requirement) }))
    .filter((row) => row.score > 0)
    .sort((a, b) => b.score - a.score);
}

export function coverage(members: Member[], requirement: Requirement) {
  const ranked = rankFor(members, requirement).filter((row) => !row.gated);
  const strict = ranked.filter((row) => requirement.certificates.every((name) => row.member.documents.some((document) => document.type.toLowerCase() === name.toLowerCase() && document.status === "verified")));
  const take = (rows: typeof ranked) => {
    let total = 0;
    const names: string[] = [];
    for (const row of rows) {
      total += offeredVolume(row.member);
      names.push(row.member.name);
      if (total >= requirement.monthlyVolume) break;
    }
    return { names, total, pct: Math.round((total / requirement.monthlyVolume) * 100) };
  };
  const strictLine = take(strict);
  const relaxedLine = take(ranked);
  const ready = strict.map((row) => row.member.name);
  return {
    strict: strictLine,
    relaxed: relaxedLine,
    sentence: `${relaxedLine.names.join(" and ")} can together offer about ${relaxedLine.total.toLocaleString("en-GB")} ${requirement.unit} a month against a ${requirement.monthlyVolume.toLocaleString("en-GB")} ${requirement.unit} requirement. ${ready.length ? `Only ${ready.join(" and ")} hold${ready.length === 1 ? "s" : ""} both certificates today.` : "No business holds every named certificate today."}`,
  };
}

import type { ChamberDocument, DocStatus, Member, Requirement } from "./types";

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

export function familyMatches(member: Member, family: string) {
  const needle = family.toLowerCase();
  return member.sector.toLowerCase() === needle || member.products.some((product) => product.name.toLowerCase().includes(needle));
}

/** One volume rule. With a family, only products in that family and unit count. Without one, every product sums. */
export function monthlyVolume(member: Member, opts?: { family?: string; unit?: string }) {
  return member.products.reduce((sum, product) => {
    if (opts?.unit && product.unit && product.unit !== opts.unit) return sum;
    if (opts?.family) {
      const needle = opts.family.toLowerCase();
      const hit = member.sector.toLowerCase() === needle || product.name.toLowerCase().includes(needle);
      if (!hit) return sum;
    }
    return sum + (product.monthlyVolume ?? 0);
  }, 0);
}

export function offeredVolume(member: Member, requirement?: Requirement) {
  if (!requirement) return monthlyVolume(member);
  return monthlyVolume(member, { family: requirement.productFamily, unit: requirement.unit });
}

export function readyForAsk(member: Member, requirement: Requirement) {
  const stage = readinessStage(member);
  const rules = [
    { label: "Export readiness stage 2", met: stage === 2, detail: `Now at stage ${stage}` },
    ...requirement.certificates.map((name) => {
      const document = member.documents.find((item) => item.type.toLowerCase() === name.toLowerCase());
      const status = document?.status.replaceAll("_", " ") ?? "not on file";
      return { label: name, met: document?.status === "verified", detail: status[0].toUpperCase() + status.slice(1) };
    }),
    { label: "Open for an export introduction", met: !gated(member), detail: gated(member) ? "On the mentoring route" : "Cleared by the Chamber" },
  ];
  const ready = stageThree(member, requirement) && !gated(member);
  return { ready, rules };
}

export function scoreBusiness(member: Member, requirement: Requirement) {
  const reasons: string[] = [];
  let score = 0;
  const family = familyMatches(member, requirement.productFamily);
  const emptyParts = { family: { earned: 0, max: 20 }, certificates: { earned: 0, max: 40 }, volume: { earned: 0, max: 20 }, membership: { earned: 0, max: 5 }, stage: { earned: 0, max: 5 }, season: { earned: 0, max: 10 } };
  if (!family) return { score: 0, reasons: ["Different product family."], gated: gated(member), stage: readinessStage(member), parts: emptyParts };
  score += 20;
  reasons.push(`Product family matches ${requirement.productFamily}.`);

  const weights = requirement.certificates.map((name) => certWeight(member, name));
  const certPoints = weights.length ? Math.round((40 * weights.reduce((sum: number, weight) => sum + weight, 0)) / weights.length) : 0;
  score += certPoints;
  requirement.certificates.forEach((name) => {
    const document = member.documents.find((item) => item.type.toLowerCase() === name.toLowerCase());
    reasons.push(`${name} ${document?.status.replaceAll("_", " ") ?? "not on file"}.`);
  });

  const offered = offeredVolume(member, requirement);
  const volumePoints = Math.round(20 * Math.min(1, offered / Math.max(1, requirement.monthlyVolume)));
  score += volumePoints;
  reasons.push(`About ${offered.toLocaleString("en-GB")} ${requirement.unit} a month covers ${Math.round((offered / requirement.monthlyVolume) * 100)}% of the ${requirement.monthlyVolume.toLocaleString("en-GB")} ${requirement.unit} asked.`);

  const membership = member.verified ? 5 : 0;
  if (member.verified) {
    score += 5;
    reasons.push("Chamber member in good standing.");
  }
  const stage = readinessStage(member);
  const stagePoints = stage >= 2 ? 5 : 0;
  if (stage >= 2) {
    score += 5;
    reasons.push("Export readiness stage 2.");
  }

  const months = member.products[0]?.seasonMonths.length ?? 0;
  const seasonHit = member.sector === "honey" || (requirement.months === "year-round" && months >= 6);
  const seasonPoints = seasonHit ? 10 : 0;
  if (seasonHit) {
    score += 10;
    reasons.push("Season covers the requirement.");
  }

  if (gated(member)) reasons.push("KNCCI is supporting this business through mentorship. Not available for export introductions.");
  return {
    score,
    reasons,
    gated: gated(member),
    stage,
    parts: {
      family: { earned: 20, max: 20 },
      certificates: { earned: certPoints, max: 40 },
      volume: { earned: volumePoints, max: 20 },
      membership: { earned: membership, max: 5 },
      stage: { earned: stagePoints, max: 5 },
      season: { earned: seasonPoints, max: 10 },
    },
  };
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
      total += offeredVolume(row.member, requirement);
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

/** Score a projected document change without mutating the store. */
export function scoreIf(member: Member, requirement: Requirement, change: { type: string; status: DocStatus }) {
  const projected: Member = {
    ...member,
    documents: member.documents.map((doc) =>
      doc.type.toLowerCase() === change.type.toLowerCase() ? { ...doc, status: change.status } : doc,
    ),
  };
  if (!projected.documents.some((doc) => doc.type.toLowerCase() === change.type.toLowerCase())) {
    projected.documents = [...projected.documents, { type: change.type, status: change.status, expiry: null }];
  }
  return scoreBusiness(projected, requirement);
}

export function coverageIf(
  requirement: Requirement,
  members: Member[],
  promote: (d: ChamberDocument) => boolean,
) {
  const projected = members.map((member) => ({
    ...member,
    documents: member.documents.map((doc) => (promote(doc) ? { ...doc, status: "verified" as DocStatus } : doc)),
  }));
  return coverage(projected, requirement);
}

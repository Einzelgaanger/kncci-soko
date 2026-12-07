import { countyOf } from "./hearing";
import { coverage, familyMatches, monthlyVolume, readinessStage } from "./match";
import type { Member, Place, Requirement } from "./types";

export function supplyByCounty(
  members: Member[],
  gazetteer: Place[],
  o?: { family?: string; sector?: string },
) {
  const bags = new Map<string, { files: number; kg: number; stage: [number, number, number] }>();
  members.forEach((member) => {
    if (!member.published || member.held) return;
    if (o?.sector && member.sector.toLowerCase() !== o.sector.toLowerCase()) return;
    if (o?.family && !familyMatches(member, o.family)) return;
    const county = countyOf(member.placeId, gazetteer);
    const row = bags.get(county) ?? { files: 0, kg: 0, stage: [0, 0, 0] };
    row.files += 1;
    row.kg += monthlyVolume(member, o?.family ? { family: o.family } : undefined);
    row.stage[readinessStage(member)] += 1;
    bags.set(county, row);
  });
  return [...bags.entries()]
    .map(([county, row]) => ({ county, ...row }))
    .sort((a, b) => b.kg - a.kg || b.files - a.files || a.county.localeCompare(b.county));
}

export function demandSupply(reqs: Requirement[], members: Member[]) {
  const active = reqs.filter((item) => item.status === "active");
  const families = [...new Set(active.map((item) => item.productFamily.toLowerCase()))];
  return families
    .map((family) => {
      const asks = active.filter((item) => item.productFamily.toLowerCase() === family);
      const askedKg = asks.reduce((sum, item) => sum + item.monthlyVolume, 0);
      const supplyKg = members
        .filter((member) => member.published && !member.held && familyMatches(member, family))
        .reduce((sum, member) => sum + monthlyVolume(member, { family }), 0);
      let strictMet = 0;
      let relaxedMet = 0;
      const certCounts = new Map<string, number>();
      asks.forEach((ask) => {
        const cover = coverage(members, ask);
        if (cover.strict.pct >= 100) strictMet += 1;
        if (cover.relaxed.pct >= 100) relaxedMet += 1;
        ask.certificates.forEach((cert) => {
          const holders = members.filter(
            (member) =>
              member.published &&
              !member.held &&
              familyMatches(member, ask.productFamily) &&
              member.documents.some((doc) => doc.type === cert && doc.status === "verified"),
          ).length;
          const prev = certCounts.get(cert);
          if (prev == null || holders < prev) certCounts.set(cert, holders);
        });
      });
      const blockers = [...certCounts.entries()].sort((a, b) => a[1] - b[1] || a[0].localeCompare(b[0]));
      const top = blockers[0];
      return {
        family,
        asks: asks.length,
        askedKg,
        supplyKg,
        strictMet,
        relaxedMet,
        topBlocker: top ? { certificate: top[0], verifiedHolders: top[1] } : undefined,
      };
    })
    .sort((a, b) => b.asks - a.asks || a.family.localeCompare(b.family));
}

import { readinessStage } from "./match";
import type { Member, Stand } from "./types";

export function placementMeans(stands: Stand[], eventId: string) {
  const rows = stands.filter((stand) => stand.eventId === eventId && typeof stand.contacts3Days === "number");
  return (["near", "middle", "far"] as const).map((band) => {
    const group = rows.filter((stand) => stand.distanceBand === band);
    const total = group.reduce((sum, stand) => sum + (stand.contacts3Days ?? 0), 0);
    return {
      band,
      n: group.length,
      mean: group.length ? Math.round(total / group.length) : 0,
      memberIds: group.map((stand) => stand.memberId),
      contacts: group.map((stand) => stand.contacts3Days ?? 0),
    };
  });
}

export function bandSummary(eventId: string, stands: Stand[], members: Member[]) {
  const byId = new Map(members.map((m) => [m.id, m]));
  return (["near", "middle", "far"] as const).map((band) => {
    const group = stands.filter((stand) => stand.eventId === eventId && stand.distanceBand === band);
    const withContacts = group.filter((stand) => typeof stand.contacts3Days === "number");
    const total = withContacts.reduce((sum, stand) => sum + (stand.contacts3Days ?? 0), 0);
    const mean = withContacts.length ? Math.round(total / withContacts.length) : 0;
    return {
      band,
      mean,
      sumText: withContacts.length
        ? `${mean} mean contacts · ${group.length} ${group.length === 1 ? "stand" : "stands"}`
        : group.length ? `${group.length} ${group.length === 1 ? "stand" : "stands"} · contacts not yet filed` : "No stands",
      stands: group.map((stand) => {
        const member = byId.get(stand.memberId);
        return {
          memberId: stand.memberId,
          contacts: stand.contacts3Days,
          stage: member ? readinessStage(member) : (0 as const),
          sector: stand.sector,
          hall: stand.hall,
          code: stand.stand,
        };
      }),
    };
  });
}

export function placementSwitchers(stands: Stand[]) {
  const byMember = new Map<string, { eventId: string; band: string; contacts?: number }[]>();
  stands.forEach((stand) => {
    const bag = byMember.get(stand.memberId) ?? [];
    bag.push({ eventId: stand.eventId, band: stand.distanceBand, contacts: stand.contacts3Days });
    byMember.set(stand.memberId, bag);
  });
  return [...byMember.entries()]
    .filter(([, visits]) => new Set(visits.map((v) => v.band)).size > 1)
    .map(([memberId, visits]) => ({ memberId, visits }));
}

export const placementBanner = "Placement, readiness and sector are mixed together here. This does not show that entrance stands are better businesses.";

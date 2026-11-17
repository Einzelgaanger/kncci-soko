import type { Stand } from "./types";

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

export const placementBanner = "Nine stands. Placement, readiness and sector are mixed together here. This does not show that entrance stands are better businesses.";

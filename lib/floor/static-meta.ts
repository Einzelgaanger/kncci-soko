/** Optional national-floor metadata written by `npm run floor:build`. */

export const FLOOR_VERSION = 1;
export const FLOOR_META_URL = `/floor/v${FLOOR_VERSION}/meta.json`;
export const FLOOR_AGG_URL = `/floor/v${FLOOR_VERSION}/aggregates.json`;
export const FLOOR_MEMBERS_INDEX_URL = `/floor/v${FLOOR_VERSION}/members.index.json`;

export type FloorMeta = {
  version: number;
  seed: number;
  scale: number;
  generatedAt: string;
  counts: {
    members: number;
    published: number;
    buyers: number;
    investors: number;
    partners: number;
    intros: number;
    sections: number;
    recordings: number;
    counties: number;
  };
};

export async function readFloorMeta(): Promise<FloorMeta | null> {
  try {
    const res = await fetch(FLOOR_META_URL, { cache: "no-store" });
    if (!res.ok) return null;
    return (await res.json()) as FloorMeta;
  } catch {
    return null;
  }
}

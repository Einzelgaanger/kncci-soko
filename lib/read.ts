import { countyOf } from "./hearing";
import { readinessStage } from "./match";
import type { Member, Place, Section, UserAccount } from "./types";

export function placePath(placeId: string, gazetteer: Place[]) {
  const names: string[] = [];
  let id: string | null = placeId;
  const seen = new Set<string>();
  while (id && !seen.has(id)) {
    seen.add(id);
    const place = gazetteer.find((item) => item.id === id);
    if (!place) break;
    names.unshift(place.name);
    id = place.parent;
  }
  return names.join(" · ");
}

export function monthlyKg(member: Member) {
  return member.products.reduce((sum, product) => sum + (product.monthlyVolume ?? 0), 0);
}

export function verifiedDocs(member: Member) {
  return member.documents.filter((document) => document.status === "verified").length;
}

export function stageLabel(member: Member) {
  const stage = readinessStage(member);
  return member.kncciFlag === "mentoring_route" ? `Stage ${stage} · mentoring` : `Stage ${stage}`;
}

export function speakerName(id: string, sections: Section[], members: Member[], gazetteer: Place[], user: UserAccount | null) {
  const home = countyOf(sections.find((section) => section.speakerId === id)?.placeId ?? "", gazetteer);
  if (user?.role === "kncci_county" && home !== user.county) return "a speaker in another county";
  return members.find((member) => member.id === id)?.name ?? id;
}

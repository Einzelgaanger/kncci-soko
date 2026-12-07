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
    if (names[0] !== place.name) names.unshift(place.name);
    id = place.parent;
  }
  return names.join(" · ");
}

export const MARKET_NAMES: Record<string, string> = {
  domestic: "Domestic",
  eac: "EAC",
  comesa: "COMESA",
  europe: "Europe",
  gulf: "Gulf",
  asia: "Asia",
  no_buyer: "No buyer named",
};

export function marketName(id: string) {
  return MARKET_NAMES[id] ?? id.charAt(0).toUpperCase() + id.slice(1).replaceAll("_", " ");
}

export const MONTH_NAMES = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

export const BAND_LABELS: Record<string, string> = {
  near: "Near the entrance",
  middle: "Middle of the floor",
  far: "Far from the entrance",
};

export function showDates(value: string) {
  const [startRaw, endRaw] = value.split("/");
  const start = new Date(`${startRaw}T00:00:00Z`);
  const end = new Date(`${endRaw ?? startRaw}T00:00:00Z`);
  if (Number.isNaN(start.getTime()) || Number.isNaN(end.getTime())) return value;
  const day = (date: Date) => `${date.getUTCDate()} ${MONTH_NAMES[date.getUTCMonth()]}`;
  if (start.getTime() === end.getTime()) return `${day(start)} ${start.getUTCFullYear()}`;
  if (start.getUTCMonth() === end.getUTCMonth() && start.getUTCFullYear() === end.getUTCFullYear()) {
    return `${start.getUTCDate()}–${day(end)} ${end.getUTCFullYear()}`;
  }
  return `${day(start)} – ${day(end)} ${end.getUTCFullYear()}`;
}

export function displayEventName(name: string) {
  return name.replace(/\s*\(sample\)\s*/gi, "").trim();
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

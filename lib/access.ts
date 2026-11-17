import type { Counterparty, IntroRequest, IntroStatus, Member } from "./types";

export function partyLabel(counterparty: Counterparty) {
  const food = counterparty.type === "buyer" ? "food " : "";
  return `${counterparty.region} ${food}${counterparty.orgType}`;
}

export function canSeeCounterparty(intro: IntroRequest | undefined) {
  return intro?.status === "introduced" || intro?.status === "continuing" || intro?.status === "closed";
}

export function canSeeMemberContact(intro: IntroRequest | undefined) {
  return canSeeCounterparty(intro);
}

export function canAdvance(member: Member, next: IntroStatus) {
  if (next === "awaiting_member" && (member.kncciFlag === "mentoring_route" || member.documents.every((document) => document.status !== "verified"))) {
    return false;
  }
  return true;
}

const FLOW: IntroStatus[] = ["requested", "reviewing", "awaiting_member", "introduced", "continuing", "closed"];

export function nextStatus(status: IntroStatus): IntroStatus | null {
  const index = FLOW.indexOf(status);
  if (index < 0 || index === FLOW.length - 1) return null;
  return FLOW[index + 1];
}

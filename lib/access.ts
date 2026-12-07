import { countyOf } from "./hearing";
import { familyMatches } from "./match";
import type { Counterparty, IntroRequest, IntroStatus, Member, Seed, UserAccount } from "./types";
import type { Fraction } from "./hearing";

const FOOD = new Set(["honey", "dairy", "fisheries", "horticulture", "cereals", "coffee", "spices", "livestock", "nuts"]);

/** Buyers in a food family stay "{region} food {orgType}". Elena remains "Northern Europe food importer". */
export function partyLabel(counterparty: Counterparty, family?: string) {
  if (counterparty.type !== "buyer") return `${counterparty.region} ${counterparty.orgType}`;
  const noun = family && !FOOD.has(family.toLowerCase()) ? `${family} ` : "food ";
  return `${counterparty.region} ${noun}${counterparty.orgType}`;
}

export function contactOpen(intro: IntroRequest, memberId: string) {
  const introduced = intro.history?.some((step) => step.status === "introduced") ?? false;
  if (!introduced) return false;
  if (!intro.memberAccepted?.[memberId]) return false;
  if (intro.memberDeclined?.[memberId]) return false;
  return true;
}

export function canSeeCounterparty(intro: IntroRequest | undefined, memberId?: string) {
  if (!intro) return false;
  if (memberId) return contactOpen(intro, memberId);
  return intro.memberIds.some((id) => contactOpen(intro, id));
}

export function canSeeMemberContact(intro: IntroRequest | undefined, memberId?: string) {
  return canSeeCounterparty(intro, memberId);
}

export type GateReason = "mentoring_route" | "no_verified_document";

export function gateSentence(reason: GateReason) {
  if (reason === "mentoring_route") return "The Chamber's support comes first. Not available for an export introduction.";
  return "No verified document is on the file yet.";
}

/** Export purchases (`buy`) stop at a mentoring route or a file with nothing verified. Mentor, invest and partner do not. */
export function advanceGate(
  intro: Pick<IntroRequest, "purpose">,
  next: IntroStatus,
  members: Member[],
): { ok: true } | { ok: false; reason: GateReason; memberIds: string[] } {
  if (next !== "awaiting_member" || intro.purpose !== "buy") return { ok: true };
  const blocked = members.filter(
    (member) => member.kncciFlag === "mentoring_route" || member.documents.every((document) => document.status !== "verified"),
  );
  if (!blocked.length) return { ok: true };
  const mentoring = blocked.some((member) => member.kncciFlag === "mentoring_route");
  return {
    ok: false,
    reason: mentoring ? "mentoring_route" : "no_verified_document",
    memberIds: blocked.map((member) => member.id),
  };
}

/** @deprecated Use advanceGate. Kept so a boolean check of one member still compiles. */
export function canAdvance(member: Member, next: IntroStatus) {
  return advanceGate({ purpose: "buy" }, next, [member]).ok;
}

const FLOW: IntroStatus[] = ["requested", "reviewing", "awaiting_member", "introduced", "continuing", "closed"];

export function nextStatus(status: IntroStatus): IntroStatus | null {
  const index = FLOW.indexOf(status);
  if (index < 0 || index === FLOW.length - 1) return null;
  return FLOW[index + 1];
}

export function waitingOn(intro: IntroRequest): { owner: "chamber" | "members" | "none"; label: string } {
  if (intro.status === "held") return { owner: "chamber", label: "Held by the Chamber" };
  if (intro.status === "requested" || intro.status === "reviewing") return { owner: "chamber", label: "Waiting on the Chamber" };
  if (intro.status === "awaiting_member") return { owner: "members", label: "Waiting on the member" };
  if (intro.status === "introduced" || intro.status === "continuing") return { owner: "none", label: "Contact open" };
  return { owner: "none", label: "Closed" };
}

export const MIN_CELL = 3;

export type Viewer =
  | { kind: "public" }
  | { kind: "member"; userId: string; memberId: string }
  | { kind: "party"; userId: string; counterpartyId: string; partyType: "buyer" | "investor" | "partner" }
  | { kind: "national"; userId: string }
  | { kind: "county"; userId: string; county: string };

export function viewerOf(user: UserAccount | null): Viewer {
  if (!user) return { kind: "public" };
  if (user.role === "member" && user.memberId) return { kind: "member", userId: user.id, memberId: user.memberId };
  if ((user.role === "buyer" || user.role === "investor" || user.role === "partner") && user.counterpartyId) {
    return { kind: "party", userId: user.id, counterpartyId: user.counterpartyId, partyType: user.role };
  }
  if (user.role === "kncci_county" && user.county) return { kind: "county", userId: user.id, county: user.county };
  if (user.role === "kncci_national") return { kind: "national", userId: user.id };
  return { kind: "public" };
}

export function partyNameFor(viewer: Viewer, party: Counterparty, state: Seed) {
  if (viewer.kind === "national") return party.name;
  if (viewer.kind === "party" && viewer.counterpartyId === party.id) return party.name;
  if (viewer.kind === "county") {
    const named = state.introRequests.some((intro) => intro.counterpartyId === party.id && intro.memberIds.some((id) => {
      const member = state.members.find((item) => item.id === id);
      return !!member && countyOf(member.placeId, state.gazetteer) === viewer.county;
    }));
    if (named) return party.name;
  }
  return partyLabel(party);
}

export function redactFraction<F extends Fraction>(fraction: F, viewer: Viewer, state: Seed): F {
  if (viewer.kind !== "county") return fraction;
  const outside = fraction.numerIds.some((id) => {
    const member = state.members.find((item) => item.id === id);
    return !member || countyOf(member.placeId, state.gazetteer) !== viewer.county;
  });
  if (outside && fraction.n < MIN_CELL) return { ...fraction, numerIds: [], denomIds: [], label: "fewer than 3" };
  const own = (id: string) => {
    const member = state.members.find((item) => item.id === id);
    return !!member && countyOf(member.placeId, state.gazetteer) === viewer.county;
  };
  return { ...fraction, numerIds: fraction.numerIds.filter(own), denomIds: fraction.denomIds.filter(own) };
}

function publicMember(member: Member): Member {
  return {
    ...member,
    contact: "",
    kncciFlag: undefined,
    seekingInvestment: null,
    documents: member.documents.map((document) => ({
      type: document.type,
      status: document.status,
      expiry: document.status === "verified" ? document.expiry : null,
    })),
  };
}

function labelledParty(party: Counterparty): Counterparty {
  const label = partyLabel(party);
  return { ...party, name: label, org: label, contact: undefined, thesis: undefined };
}

/** What this viewer is allowed to read. Counts that must stay national are computed before this projection. */
export function projectState(state: Seed, viewer: Viewer): Seed {
  const next = structuredClone(state);
  if (viewer.kind === "national") return next;
  const home = (placeId: string) => countyOf(placeId, state.gazetteer);

  if (viewer.kind === "public") {
    next.members = next.members.filter((member) => member.published && !member.held).map(publicMember);
    next.sections = [];
    next.recordings = [];
    next.disagreements = [];
    next.counterparties = [];
    next.requirements = [];
    next.introRequests = [];
    next.usageEvents = [];
    next.briefings = [];
    next.corrections = [];
    next.enquiries = [];
    next.shortlists = {};
    next.users = [];
    next.stands = next.stands.map((stand) => {
      const event = next.events.find((item) => item.id === stand.eventId);
      return event && eventPhase(event.dates) === "past" ? { ...stand, hall: "" } : stand;
    });
    return next;
  }

  if (viewer.kind === "member") {
    const self = viewer.memberId;
    const selfMember = next.members.find((member) => member.id === self);
    next.members = next.members.filter((member) => member.id === self || (member.published && !member.held)).map((member) => (member.id === self ? member : publicMember(member)));
    next.sections = next.sections.filter((section) => section.speakerId === self);
    next.recordings = next.recordings.filter((recording) => recording.speakerId === self);
    next.disagreements = next.disagreements.filter((row) => row.memberId === self);
    next.requirements = next.requirements
      .filter((requirement) => requirement.status === "active" && requirement.showAnonymised && !!selfMember && familyMatches(selfMember, requirement.productFamily))
      .map((requirement) => ({ ...requirement, text: "" }));
    const openParties = new Set(next.introRequests.filter((intro) => intro.memberIds.includes(self) && contactOpen(intro, self)).map((intro) => intro.counterpartyId));
    const visibleParties = new Set(next.requirements.map((requirement) => requirement.counterpartyId));
    next.counterparties = next.counterparties
      .filter((party) => openParties.has(party.id) || visibleParties.has(party.id))
      .map((party) => (openParties.has(party.id) ? party : labelledParty(party)));
    next.introRequests = next.introRequests
      .filter((intro) => intro.memberIds.includes(self))
      .map((intro) => ({
        ...intro,
        kncciNotes: [],
        messageToMember: intro.status === "awaiting_member" || intro.history.some((step) => step.status === "awaiting_member") ? intro.messageToMember : undefined,
        memberDeclined: intro.memberDeclined?.[self] ? { [self]: intro.memberDeclined[self] } : {},
      }));
    next.enquiries = [];
    next.users = next.users.filter((account) => account.id === viewer.userId);
    return next;
  }

  if (viewer.kind === "party") {
    const mine = next.introRequests.filter((intro) => intro.counterpartyId === viewer.counterpartyId);
    const openMembers = new Set(mine.flatMap((intro) => intro.memberIds.filter((id) => contactOpen(intro, id))));
    next.members = next.members.filter((member) => member.published && !member.held).map((member) => (openMembers.has(member.id) ? member : publicMember(member)));
    next.sections = [];
    next.recordings = [];
    next.disagreements = [];
    next.requirements = next.requirements.filter((requirement) => requirement.counterpartyId === viewer.counterpartyId);
    next.counterparties = next.counterparties.filter((party) => party.id === viewer.counterpartyId);
    next.introRequests = mine.map((intro) => ({
      ...intro,
      memberDeclined: Object.fromEntries(Object.entries(intro.memberDeclined ?? {}).map(([id, row]) => [id, { ...row, reason: "other" as const }])),
    }));
    next.enquiries = [];
    next.briefings = [];
    next.users = next.users.filter((account) => account.id === viewer.userId);
    return next;
  }

  const county = viewer.county;
  const inCountyMember = (id: string) => {
    const member = state.members.find((item) => item.id === id);
    return !!member && home(member.placeId) === county;
  };
  next.members = next.members.map((member) => (home(member.placeId) === county ? member : publicMember(member)));
  next.sections = next.sections.filter((section) => home(section.placeId) === county);
  next.recordings = next.recordings.filter((recording) => inCountyMember(recording.speakerId));
  next.disagreements = next.disagreements.filter((row) => inCountyMember(row.memberId));
  const localIntros = next.introRequests.filter((intro) => intro.memberIds.some(inCountyMember));
  const localParties = new Set(localIntros.map((intro) => intro.counterpartyId));
  next.introRequests = next.introRequests.map((intro) => (
    intro.memberIds.some(inCountyMember)
      ? intro
      : { ...intro, message: "", messageToMember: undefined, kncciNotes: [], memberIds: [], memberAccepted: {}, memberDeclined: {} }
  ));
  next.counterparties = next.counterparties.map((party) => (localParties.has(party.id) ? party : labelledParty(party)));
  next.requirements = next.requirements.map((requirement) => (localParties.has(requirement.counterpartyId) ? requirement : { ...requirement, text: "" }));
  next.enquiries = [];
  next.users = next.users.filter((account) => account.id === viewer.userId || account.role === "kncci_national" || account.county === county);
  return next;
}

export function eventPhase(dates: string, today = new Date()): "upcoming" | "live" | "past" {
  const [start, end] = dates.split("/");
  const day = today.toISOString().slice(0, 10);
  if (day < start) return "upcoming";
  if (end && day > end) return "past";
  if (!end && day > start) return "past";
  return "live";
}

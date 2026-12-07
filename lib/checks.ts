import { placeReadings } from "./atlas";
import { countyOf } from "./hearing";
import { rankFor } from "./match";
import type { Member, Requirement, Section, Seed } from "./types";

/** Sections the hearing may count. A missing reviewed flag is a legacy cut and stays in. */
export function withHeardSections(state: Pick<Seed, "sections" | "recordings">) {
  return state.sections.filter((section) => {
    const recording = state.recordings.find((item) => item.id === section.recordingId);
    if (recording && recording.consent.hearing === false) return false;
    if (section.reviewed === false) return false;
    return true;
  });
}

export function volumeChecks(member: Member, sections: Section[]) {
  return sections
    .filter((section) => section.speakerId === member.id && section.type === "fact" && typeof section.fact?.value === "number")
    .map((section) => ({
      section,
      said: section.fact?.value as number,
      filed: member.products[0]?.monthlyVolume ?? 0,
    }))
    .filter((row) => row.said !== row.filed);
}

/** Verified documents whose expiry has passed become expired. The seed's dates sit after the hearing tests. */
export function expireDocuments(state: Seed, today = new Date().toISOString().slice(0, 10)) {
  state.members.forEach((member) => {
    member.documents.forEach((document) => {
      if (document.status === "verified" && document.expiry && document.expiry < today) document.status = "expired";
    });
  });
  return state;
}

export function requirementBlockers(state: Seed, requirement: Requirement) {
  const ranked = rankFor(state.members.filter((member) => member.published && !member.held), requirement);
  const missingCertificates = requirement.certificates.filter((name) => !state.members.some((member) => (
    member.documents.some((document) => document.type.toLowerCase() === name.toLowerCase() && document.status === "verified")
  )));
  const gated = ranked.filter((row) => row.gated).map((row) => ({
    memberId: row.member.id,
    name: row.member.name,
    reason: row.member.kncciFlag === "mentoring_route" ? "The Chamber's support comes first." : "No verified document is on the file yet.",
  }));
  const counties = new Set(ranked.map((row) => countyOf(row.member.placeId, state.gazetteer)));
  const placeProblems = placeReadings(withHeardSections(state), state.gazetteer).filter((row) => row.placeProblem && counties.has(row.countyId));
  const coldChain = requirement.needsColdChain ? placeProblems.filter((row) => row.issue === "refrigeration") : [];
  return { missingCertificates, gated, placeProblems, coldChain };
}

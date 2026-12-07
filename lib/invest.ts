import type { Investment, Member } from "./types";

export function thesisFit(
  thesis: { sectors: string[]; instruments: string[]; ticket: string },
  investment: Investment | null,
  sector: string,
) {
  const sectorRule = thesis.sectors.some((item) => item.toLowerCase() === sector.toLowerCase());
  const instrumentRule = !!investment && thesis.instruments.some((item) => item.toLowerCase() === investment.instrument.toLowerCase());
  const bandRule = !!investment && investment.band === thesis.ticket;
  const missing = thesis.sectors.filter((item) => item.toLowerCase() !== sector.toLowerCase());
  return {
    met: [sectorRule, instrumentRule, bandRule].filter(Boolean).length,
    rules: [
      { label: "Sector", met: sectorRule, detail: sectorRule ? sector : `File is ${sector}` },
      { label: "Instrument", met: instrumentRule, detail: investment?.instrument ?? "Not raising" },
      { label: "Ticket", met: bandRule, detail: investment?.band ?? "No band" },
    ],
    gap: missing.length ? `No published file records ${missing.join(", ")} on this business.` : "",
  };
}

export function namedInNote(speakerId: string, peer: Member, sections: { id: string; speakerId: string; otherPlaceId: string | null; type: string; quoteEn: string }[], gazetteerCounty: (placeId: string) => string) {
  return sections.find((section) => {
    if (section.speakerId !== speakerId || section.type !== "ask" || !section.otherPlaceId) return false;
    return gazetteerCounty(peer.placeId) === section.otherPlaceId || peer.placeId.startsWith(`${section.otherPlaceId}.`) || peer.placeId === section.otherPlaceId;
  });
}

import { countyOf } from "./hearing";
import { familyMatches } from "./match";
import type { ChamberDocument, DocStatus, Member, Place, Requirement } from "./types";

const DOC_STATUSES: DocStatus[] = ["verified", "submitted", "in_progress", "not_started", "missing", "expired"];

function emptyCell(): Record<DocStatus | "total", number> {
  return Object.fromEntries([...DOC_STATUSES.map((s) => [s, 0]), ["total", 0]]) as Record<DocStatus | "total", number>;
}

export function docMatrix(members: Member[], gazetteer: Place[], o: { by: "sector" | "county" }) {
  const cols = [...new Set(members.flatMap((member) => member.documents.map((doc) => doc.type)))].sort();
  const rowIds = [
    ...new Set(
      members
        .filter((member) => member.published)
        .map((member) => (o.by === "sector" ? member.sector : countyOf(member.placeId, gazetteer))),
    ),
  ].sort();
  const grid = new Map<string, Map<string, Record<DocStatus | "total", number>>>();

  members.forEach((member) => {
    if (!member.published) return;
    const row = o.by === "sector" ? member.sector : countyOf(member.placeId, gazetteer);
    const rowBag = grid.get(row) ?? new Map();
    member.documents.forEach((doc) => {
      const cell = rowBag.get(doc.type) ?? emptyCell();
      cell[doc.status] += 1;
      cell.total += 1;
      rowBag.set(doc.type, cell);
    });
    grid.set(row, rowBag);
  });

  return {
    rows: rowIds,
    cols,
    cell(row: string, col: string) {
      return grid.get(row)?.get(col) ?? emptyCell();
    },
  };
}

export function expiringWithin(members: Member[], days: number, today: Date = new Date()) {
  const limit = today.getTime() + days * 86_400_000;
  const out: { memberId: string; type: string; expiry: string }[] = [];
  members.forEach((member) => {
    member.documents.forEach((doc: ChamberDocument) => {
      if (!doc.expiry || doc.status !== "verified") return;
      const t = new Date(doc.expiry).getTime();
      if (Number.isNaN(t)) return;
      if (t >= today.getTime() && t <= limit) out.push({ memberId: member.id, type: doc.type, expiry: doc.expiry });
    });
  });
  return out.sort((a, b) => a.expiry.localeCompare(b.expiry) || a.memberId.localeCompare(b.memberId));
}

export function askedVerifiedByNone(reqs: Requirement[], members: Member[]) {
  const active = reqs.filter((item) => item.status === "active");
  const certs = [...new Set(active.flatMap((item) => item.certificates))];
  return certs
    .map((certificate) => {
      const asks = active.filter((item) => item.certificates.includes(certificate)).length;
      let submitted = 0;
      let inProgress = 0;
      let verified = 0;
      members.forEach((member) => {
        if (!member.published) return;
        const relevant = active.some((ask) => ask.certificates.includes(certificate) && familyMatches(member, ask.productFamily));
        if (!relevant) return;
        const doc = member.documents.find((item) => item.type === certificate);
        if (!doc) return;
        if (doc.status === "verified") verified += 1;
        else if (doc.status === "submitted") submitted += 1;
        else if (doc.status === "in_progress") inProgress += 1;
      });
      return { certificate, asks, submitted, inProgress, verified };
    })
    .filter((row) => row.verified === 0)
    .sort((a, b) => b.asks - a.asks || a.certificate.localeCompare(b.certificate));
}

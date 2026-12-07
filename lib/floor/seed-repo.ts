import { countyOf } from "../hearing";
import { monthlyVolume, readinessStage } from "../match";
import { waitingOn } from "../access";
import type { Member, Seed } from "../types";
import type { FloorRepo, MemberQuery, PageResult } from "./types";

function pageOf<T>(rows: T[], page = 1, pageSize = 50): PageResult<T> {
  const safePage = Math.max(1, page);
  const size = Math.min(100, Math.max(1, pageSize));
  const start = (safePage - 1) * size;
  return { rows: rows.slice(start, start + size), total: rows.length, page: safePage, pageSize: size };
}

export class SeedRepo implements FloorRepo {
  constructor(private state: Seed) {}

  seed() {
    return this.state;
  }

  membersPage(query: MemberQuery): PageResult<Member> {
    let rows = this.state.members.slice();
    if (query.published) rows = rows.filter((m) => m.published && !m.held);
    if (query.q) {
      const q = query.q.toLowerCase();
      rows = rows.filter(
        (m) =>
          m.name.toLowerCase().includes(q) ||
          m.id.toLowerCase().includes(q) ||
          m.sector.toLowerCase().includes(q) ||
          m.placeId.toLowerCase().includes(q),
      );
    }
    if (query.county) {
      rows = rows.filter((m) => countyOf(m.placeId, this.state.gazetteer) === query.county);
    }
    if (query.sector) {
      rows = rows.filter((m) => m.sector.toLowerCase() === query.sector!.toLowerCase());
    }
    if (query.stage !== undefined && query.stage !== "") {
      rows = rows.filter((m) => readinessStage(m) === query.stage);
    }
    const sort = query.sort ?? "name";
    rows.sort((a, b) => {
      if (sort === "volume") return monthlyVolume(b) - monthlyVolume(a) || a.name.localeCompare(b.name);
      if (sort === "stage") return readinessStage(b) - readinessStage(a) || a.name.localeCompare(b.name);
      return a.name.localeCompare(b.name);
    });
    return pageOf(rows, query.page, query.pageSize);
  }

  counterpartiesPage(query: { q?: string; type?: string; page?: number; pageSize?: number }) {
    let rows = this.state.counterparties.slice();
    if (query.type && query.type !== "all") rows = rows.filter((p) => p.type === query.type);
    if (query.q) {
      const q = query.q.toLowerCase();
      rows = rows.filter((p) => p.name.toLowerCase().includes(q) || p.org.toLowerCase().includes(q) || p.id.toLowerCase().includes(q));
    }
    rows.sort((a, b) => a.org.localeCompare(b.org));
    return pageOf(rows, query.page, query.pageSize);
  }

  introsPage(query: { queue?: string; page?: number; pageSize?: number }) {
    let rows = this.state.introRequests.slice();
    if (query.queue === "chamber") rows = rows.filter((i) => waitingOn(i).owner === "chamber");
    else if (query.queue === "members") rows = rows.filter((i) => waitingOn(i).owner === "members");
    else if (query.queue === "held") rows = rows.filter((i) => i.status === "held");
    else if (query.queue === "overdue") {
      // age-based overdue left to callers with INTRO_TARGET_DAYS; here keep waiting statuses
      rows = rows.filter((i) => i.status === "requested" || i.status === "reviewing" || i.status === "awaiting_member");
    }
    rows.sort((a, b) => (b.history?.[0]?.at ?? "").localeCompare(a.history?.[0]?.at ?? ""));
    return pageOf(rows, query.page, query.pageSize);
  }
}

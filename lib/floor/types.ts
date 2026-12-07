import type { Member, Seed } from "../types";

export interface MemberQuery {
  q?: string;
  county?: string;
  sector?: string;
  stage?: 0 | 1 | 2 | "";
  published?: boolean;
  sort?: "name" | "volume" | "stage";
  page?: number;
  pageSize?: number;
}

export interface PageResult<T> {
  rows: T[];
  total: number;
  page: number;
  pageSize: number;
}

export interface FloorRepo {
  seed(): Seed;
  membersPage(query: MemberQuery): PageResult<Member>;
  counterpartiesPage(query: { q?: string; type?: string; page?: number; pageSize?: number }): PageResult<Seed["counterparties"][number]>;
  introsPage(query: { queue?: string; page?: number; pageSize?: number }): PageResult<Seed["introRequests"][number]>;
}

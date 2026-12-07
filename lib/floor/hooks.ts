"use client";

import { useMemo } from "react";
import { useSoko } from "../store";
import { SeedRepo } from "./seed-repo";
import type { MemberQuery } from "./types";

export function useFloorRepo() {
  const { state } = useSoko();
  return useMemo(() => new SeedRepo(state), [state]);
}

export function useMembersPage(query: MemberQuery) {
  const repo = useFloorRepo();
  return useMemo(() => repo.membersPage(query), [repo, query]);
}

export function useCounterpartiesPage(query: { q?: string; type?: string; page?: number; pageSize?: number }) {
  const repo = useFloorRepo();
  return useMemo(() => repo.counterpartiesPage(query), [repo, query]);
}

export function useIntrosPage(query: { queue?: string; page?: number; pageSize?: number }) {
  const repo = useFloorRepo();
  return useMemo(() => repo.introsPage(query), [repo, query]);
}

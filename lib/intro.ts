import { waitingOn } from "./access";
import type { IntroRequest, IntroStatus } from "./types";

export const INTRO_TARGET_DAYS = { requested: 2, reviewing: 5, awaiting_member: 7 } as const;

export type IntroSource = "assistant" | "investment" | "mentorship" | "voice_ask" | "chamber";

export function introSource(i: IntroRequest & { source?: IntroSource }): IntroSource {
  if (i.source) return i.source;
  if (i.purpose === "invest") return "investment";
  if (i.purpose === "mentor" || i.purpose === "partner") return "mentorship";
  if (i.sourceSectionId) return "voice_ask";
  if (i.initiatedBy === "chamber") return "chamber";
  return "assistant";
}

function daysBetween(iso: string, today: Date) {
  const start = new Date(iso);
  if (Number.isNaN(start.getTime())) return 0;
  return Math.max(0, Math.floor((today.getTime() - start.getTime()) / 86_400_000));
}

function median(values: number[]) {
  if (!values.length) return 0;
  const sorted = values.slice().sort((a, b) => a - b);
  const mid = Math.floor(sorted.length / 2);
  return sorted.length % 2 ? sorted[mid] : Math.round((sorted[mid - 1] + sorted[mid]) / 2);
}

const STATUSES: IntroStatus[] = ["requested", "reviewing", "awaiting_member", "introduced", "continuing", "closed", "held"];

export function pipelineStats(intros: IntroRequest[], today: Date = new Date()) {
  const byStatus = Object.fromEntries(
    STATUSES.map((status) => [status, { count: 0, medianDays: 0, overdue: 0 }]),
  ) as Record<IntroStatus, { count: number; medianDays: number; overdue: number }>;

  const ages = Object.fromEntries(STATUSES.map((s) => [s, [] as number[]])) as Record<IntroStatus, number[]>;

  intros.forEach((intro) => {
    const at = intro.history?.[0]?.at ?? "";
    const age = at ? daysBetween(at, today) : 0;
    byStatus[intro.status].count += 1;
    ages[intro.status].push(age);
    const target =
      intro.status === "requested" || intro.status === "reviewing" || intro.status === "awaiting_member"
        ? INTRO_TARGET_DAYS[intro.status]
        : null;
    if (target != null && age > target) byStatus[intro.status].overdue += 1;
  });

  STATUSES.forEach((status) => {
    byStatus[status].medianDays = median(ages[status]);
  });

  const outcomes: Record<string, number> = {
    deal_started: 0,
    no_fit: 0,
    declined: 0,
    withdrawn: 0,
    closed_by_chamber: 0,
    unknown: 0,
  };
  intros.forEach((intro) => {
    const key = intro.outcome ?? (intro.status === "closed" ? "unknown" : null);
    if (!key) return;
    if (key in outcomes) outcomes[key] += 1;
    else outcomes.unknown += 1;
  });

  const waiting = { chamber: 0, members: 0, requester: 0 };
  intros.forEach((intro) => {
    const w = waitingOn(intro);
    if (w.owner === "chamber") waiting.chamber += 1;
    else if (w.owner === "members") waiting.members += 1;
    else if (intro.status === "introduced" || intro.status === "continuing") waiting.requester += 1;
  });

  const bySource = Object.fromEntries(
    (["assistant", "investment", "mentorship", "voice_ask", "chamber"] as IntroSource[]).map((s) => [s, 0]),
  ) as Record<IntroSource, number>;
  intros.forEach((intro) => {
    bySource[introSource(intro)] += 1;
  });

  return { byStatus, outcomes, waitingOn: waiting, bySource };
}

export function introAgeDays(intro: IntroRequest, today: Date = new Date()) {
  const at = intro.history?.[0]?.at ?? "";
  return at ? daysBetween(at, today) : 0;
}

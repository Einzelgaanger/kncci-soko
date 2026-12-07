"use client";

import { INTRO_TARGET_DAYS, introAgeDays } from "@/lib/intro";
import type { IntroRequest, IntroStatus } from "@/lib/types";

const BUCKETS = [
  { id: "0-2", label: "0–2d", min: 0, max: 2 },
  { id: "3-7", label: "3–7d", min: 3, max: 7 },
  { id: "8-14", label: "8–14d", min: 8, max: 14 },
  { id: "15+", label: "15+d", min: 15, max: Number.POSITIVE_INFINITY },
] as const;

function inBucket(age: number, min: number, max: number) {
  if (max === Number.POSITIVE_INFINITY) return age >= min;
  return age >= min && age <= max;
}

export function AgingBars({
  label,
  status,
  intros,
  today = new Date(),
}: {
  label: string;
  status: IntroStatus;
  intros: IntroRequest[];
  today?: Date;
}) {
  const filtered = intros.filter((item) => item.status === status);
  if (!filtered.length) return null;
  const target =
    status === "requested" || status === "reviewing" || status === "awaiting_member"
      ? INTRO_TARGET_DAYS[status]
      : null;
  const counts = BUCKETS.map((bucket) => ({
    ...bucket,
    count: filtered.filter((item) => inBucket(introAgeDays(item, today), bucket.min, bucket.max)).length,
    late: target != null && bucket.min > target,
  }));
  const total = filtered.length;

  return (
    <div className="aging-bars text-sm">
      <p className="font-bold">{label}</p>
      <div className="mt-1 flex h-3 gap-0.5 overflow-hidden rounded" aria-hidden>
        {counts.map((row) => (
          <span
            key={row.id}
            style={{
              flexGrow: row.count,
              background: row.late && row.count ? "#F0C419" : "#0E1F1A",
              opacity: row.count ? 1 : 0.15,
            }}
          />
        ))}
      </div>
      <div className="mt-1 flex flex-wrap gap-x-3 gap-y-1 text-xs text-muted tabular-nums">
        {counts.map((row) => (
          <span key={row.id}>
            {row.label}: {row.count}
            {target != null && row.min > target && row.count ? " · past target" : ""}
          </span>
        ))}
        <span>· {total} in queue</span>
      </div>
    </div>
  );
}
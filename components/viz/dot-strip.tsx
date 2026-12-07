"use client";

import { bandSummary } from "@/lib/placement";

const STAGE_FILL = ["#EEF2EE", "#8DB39A", "#3F6F55"] as const;

type BandRow = ReturnType<typeof bandSummary>[number];

export function DotStrip({ rows, means }: { rows: BandRow[]; means?: { band: string; mean: number; n: number; contacts: number[] }[] }) {
  const maxContacts = Math.max(1, ...rows.flatMap((row) => row.stands.map((s) => s.contacts ?? 0)));
  return (
    <div className="dot-strip space-y-4">
      {rows.map((row) => {
        const meanRow = means?.find((item) => item.band === row.band);
        const bandLabel = row.band === "near" ? "Near the entrance" : row.band === "middle" ? "Middle of the floor" : "Far from the entrance";
        return (
          <div key={row.band}>
            <div className="flex flex-wrap items-baseline justify-between gap-2 text-sm">
              <span className="font-bold capitalize">{bandLabel}</span>
              <span className="text-muted tabular-nums">{row.sumText}</span>
            </div>
            <div className="mt-2 flex flex-wrap items-end gap-1 min-h-[1.25rem]">
              {row.stands.map((stand) => {
                const contacts = stand.contacts ?? 0;
                const scale = contacts > 0 ? 0.45 + (contacts / maxContacts) * 0.55 : 0.35;
                return (
                  <span
                    key={stand.memberId}
                    className="inline-block rounded-full"
                    title={`${stand.memberId} · stage ${stand.stage}${typeof stand.contacts === "number" ? ` · ${stand.contacts} contacts` : ""}`}
                    style={{
                      width: `${Math.round(scale * 12)}px`,
                      height: `${Math.round(scale * 12)}px`,
                      background: STAGE_FILL[stand.stage] ?? STAGE_FILL[0],
                      border: typeof stand.contacts !== "number" ? "1px dashed var(--line, #c5d9cb)" : undefined,
                    }}
                  />
                );
              })}
              {meanRow && meanRow.n > 0 ? (
                <span className="ml-2 text-xs text-muted tabular-nums">
                  mean {meanRow.mean}
                  {meanRow.contacts.length ? ` · ${meanRow.contacts.join(" + ")} ÷ ${meanRow.n}` : ""}
                </span>
              ) : null}
            </div>
          </div>
        );
      })}
      <p className="text-xs text-muted">Dot colour is readiness stage (0–2), not placement quality.</p>
    </div>
  );
}
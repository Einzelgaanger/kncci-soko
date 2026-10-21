"use client";

import Link from "next/link";
import { PageIntro, Panel, Meter, Pill } from "@/components/ui";
import { analyzeText } from "@/lib/insights";
import { sentimentLabel } from "@/lib/format";
import { useSoko } from "@/lib/store";

export default function FeedbackPage() {
  const { feedback } = useSoko();
  const readings = feedback.map((item) => ({ item, reading: analyzeText(item.text) }));
  const themeCounts = new Map<string, number>();
  const sentimentCounts = { positive: 0, mixed: 0, concern: 0 };
  readings.forEach(({ reading }) => {
    sentimentCounts[reading.sentiment] += 1;
    reading.themes.forEach((theme) => themeCounts.set(theme, (themeCounts.get(theme) ?? 0) + 1));
  });
  const themes = [...themeCounts.entries()].sort((a, b) => b[1] - a[1]);
  const max = themes[0]?.[1] ?? 1;

  return (
    <div>
      <PageIntro
        kicker="Feedback evidence"
        title="What people said while they were still there."
        lede="The reading looks for repeated phrases and a rough tone. It does not replace an interview. It tells you which interviews are worth the hour."
        action={
          <Link href="/reflect" className="rounded-full border border-line bg-white px-4 py-2 text-sm">
            Add a reflection
          </Link>
        }
      />
      <div className="grid gap-4 lg:grid-cols-5">
        <Panel className="lg:col-span-3">
          <h2 className="font-display text-2xl">Themes</h2>
          <ul className="mt-4 space-y-3">
            {themes.map(([label, count]) => (
              <li key={label}>
                <div className="mb-1 flex justify-between text-sm">
                  <span>{label}</span>
                  <span className="text-muted">{count}</span>
                </div>
                <Meter value={count} max={max} tone={label === "Product quality" ? "canopy" : "brass"} />
              </li>
            ))}
          </ul>
        </Panel>
        <Panel className="lg:col-span-2">
          <h2 className="font-display text-2xl">Tone</h2>
          <ul className="mt-4 space-y-2 text-sm">
            {(["concern", "mixed", "positive"] as const).map((tone) => (
              <li key={tone} className="flex items-center justify-between rounded-2xl bg-cream px-3 py-2">
                <span>{sentimentLabel(tone)}</span>
                <span>{sentimentCounts[tone]}</span>
              </li>
            ))}
          </ul>
          <p className="mt-4 text-sm leading-relaxed text-muted">
            {feedback.length} reflections in the pool. Add one from the public page and this count moves.
          </p>
        </Panel>
      </div>
      <div className="mt-4 space-y-3">
        {readings.map(({ item, reading }) => (
          <Panel key={item.id}>
            <div className="flex flex-wrap items-center gap-2">
              <Pill tone={reading.sentiment === "concern" ? "clay" : reading.sentiment === "positive" ? "good" : "brass"}>
                {sentimentLabel(reading.sentiment)}
              </Pill>
              <span className="text-xs uppercase tracking-[0.14em] text-muted">
                {item.stakeholder} · {item.day}
              </span>
            </div>
            <p className="mt-3 text-sm leading-relaxed">{item.text}</p>
            <p className="mt-2 text-xs text-muted">{reading.themes.join(" · ")}</p>
          </Panel>
        ))}
      </div>
    </div>
  );
}

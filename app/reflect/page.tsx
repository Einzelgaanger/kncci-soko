"use client";

import Link from "next/link";
import { useState } from "react";
import { Button, fieldClass, Kicker, Panel, Wordmark } from "@/components/ui";
import { events } from "@/lib/data";
import { analyzeText } from "@/lib/insights";
import { sentimentLabel } from "@/lib/format";
import { useSoko } from "@/lib/store";
import type { Stakeholder } from "@/lib/types";

const prompts = [
  "The honey stands were scattered. I had to walk the whole venue to compare suppliers, and the signage did not help.",
  "Our stand was far from the entrance. Visitors were tired and we logged only one opportunity.",
  "After the event there was no follow-up. I lost the buyer’s details and a digital introduction would have kept the conversation.",
];

export default function ReflectPage() {
  const { addFeedback, hydrated } = useSoko();
  const [stakeholder, setStakeholder] = useState<Stakeholder>("business");
  const [day, setDay] = useState("Day 2");
  const [eventId, setEventId] = useState(events[0].id);
  const [text, setText] = useState("");
  const [consent, setConsent] = useState(false);
  const [reading, setReading] = useState<ReturnType<typeof analyzeText> | null>(null);

  function submit(event: React.FormEvent) {
    event.preventDefault();
    if (!text.trim() || !consent) return;
    const next = analyzeText(text);
    addFeedback({ stakeholder, day, text, eventId });
    setReading(next);
    setText("");
    setConsent(false);
  }

  return (
    <div className="min-h-screen">
      <header className="mx-auto flex max-w-3xl items-center justify-between px-4 py-5">
        <Wordmark />
        <Link href="/enter" className="text-sm text-canopy">
          Desks
        </Link>
      </header>
      <main className="mx-auto max-w-3xl px-4 pb-16">
        <Kicker>Participant reflection</Kicker>
        <h1 className="mt-2 font-display text-5xl tracking-tight">Say what the day was like, while the day is still the day.</h1>
        <p className="mt-3 text-muted leading-relaxed">
          A questionnaire after everyone has gone home misses the people who were tired, busy, or already on the road.
          This page takes a short reflection during the event. A later release can accept a voice note. This demonstration stores the words and reads them for themes.
        </p>
        <form onSubmit={submit} className="mt-6 space-y-4">
          <div className="grid gap-3 sm:grid-cols-3">
            <label className="text-sm">
              Event
              <select className={`${fieldClass} mt-1`} value={eventId} onChange={(event) => setEventId(event.target.value)}>
                {events.map((item) => (
                  <option key={item.id} value={item.id}>
                    {item.name}
                  </option>
                ))}
              </select>
            </label>
            <label className="text-sm">
              You are
              <select
                className={`${fieldClass} mt-1`}
                value={stakeholder}
                onChange={(event) => setStakeholder(event.target.value as Stakeholder)}
              >
                <option value="business">A business</option>
                <option value="investor">An investor</option>
                <option value="buyer">A buyer</option>
                <option value="partner">A partner</option>
              </select>
            </label>
            <label className="text-sm">
              When
              <select className={`${fieldClass} mt-1`} value={day} onChange={(event) => setDay(event.target.value)}>
                <option>Day 1</option>
                <option>Day 2</option>
                <option>Day 3</option>
                <option>After</option>
              </select>
            </label>
          </div>
          <div className="flex flex-wrap gap-2">
            {prompts.map((prompt, index) => (
              <button
                key={prompt}
                type="button"
                className="rounded-full border border-line bg-white px-3 py-1 text-left text-xs text-muted"
                onClick={() => setText(prompt)}
              >
                Sample {index + 1}: {prompt.slice(0, 48)}…
              </button>
            ))}
          </div>
          <textarea
            className={fieldClass}
            rows={6}
            value={text}
            placeholder="A few sentences are enough."
            onChange={(event) => setText(event.target.value)}
          />
          <label className="flex items-start gap-2 text-sm">
            <input type="checkbox" className="mt-1" checked={consent} onChange={(event) => setConsent(event.target.checked)} />
            <span>I agree that KNCCI may use this reflection in aggregated event analysis. Do not include another person’s private contact details.</span>
          </label>
          <Button type="submit" disabled={!hydrated || !text.trim() || !consent}>
            Add this to the evidence
          </Button>
        </form>
        {reading ? (
          <Panel className="mt-6">
            <Kicker>How this one was read</Kicker>
            <p className="mt-2 text-lg">{sentimentLabel(reading.sentiment)} · {reading.themes.join(", ")}</p>
            <p className="mt-2 text-sm text-muted">
              The secretariat desk now includes it. This reading looks for repeated phrases. It is a first pass, meant to show which conversations deserve a longer interview.
            </p>
            <Link href="/admin/feedback" className="mt-3 inline-block text-sm text-canopy">
              Open the feedback desk after you enter as secretariat
            </Link>
          </Panel>
        ) : null}
      </main>
    </div>
  );
}

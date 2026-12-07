"use client";

import { Suspense, useState } from "react";
import { useSearchParams } from "next/navigation";
import { SpanPlayer, Tabs } from "@/components/chrome";
import { ErrorSummary, Steps } from "@/components/civic";
import { EmptyShell } from "@/components/portal";
import { countyOf } from "@/lib/hearing";
import { useSoko } from "@/lib/store";

function Voice() {
  const search = useSearchParams();
  const tab = search.get("tab") ?? "record";
  const { state, user, revealRecording, confirmIdentity, setConsent, withdrawConsent } = useSoko();
  const member = state.members.find((item) => item.id === user?.memberId);
  const recording = state.recordings.find((item) => item.speakerId === member?.id && item.simulated);
  const revealed = recording?.status === "cut";
  const sections = state.sections.filter((section) => section.recordingId === recording?.id);
  const disagreement = state.disagreements.find((item) => item.memberId === member?.id && item.status === "open");
  const [hearing, setHearing] = useState(recording?.consent.hearing ?? true);
  const [quote, setQuote] = useState(recording?.consent.quoteByName ?? false);
  const [error, setError] = useState(false);
  const [phase, setPhase] = useState<"idle" | "received" | "transcribed" | "cut">("idle");

  function useSample() {
    if (!hearing) {
      setError(true);
      return;
    }
    if (!recording) return;
    setConsent(recording.id, { hearing, quoteByName: quote });
    setError(false);
    setPhase("received");
    window.setTimeout(() => setPhase("transcribed"), 700);
    window.setTimeout(() => {
      setPhase("cut");
      revealRecording(recording.id);
    }, 1400);
  }

  const step = phase === "cut" ? 3 : phase === "transcribed" ? 2 : phase === "received" ? 1 : 0;

  return (
    <div>
      <p className="kicker">Voice</p>
      <h1 className="mt-2">A voice note for the Kenya National Chamber of Commerce and Industry</h1>
      <Tabs current={tab} tabs={[{ id: "record", label: "Record" }, { id: "transcripts", label: "My transcripts" }, { id: "sections", label: "My sections" }, { id: "briefings", label: "Briefings" }]} />
      {tab === "record" ? (
        <div className="mt-4 max-w-2xl">
          <p>Speak in Kiswahili or English. With your consent, the note is received, transcribed, and cut into sections. The Kenya National Chamber of Commerce and Industry can then join every bee farmer, split a county by the problem people named, and keep a place problem separate from an industry problem.</p>
          <Steps steps={["Consent", "Received", "Transcribed", "Cut into sections"]} current={step} />
          {error ? <ErrorSummary errors={[{ href: "#hearing-consent", text: "Confirm that KNCCI may transcribe this note and use the aggregate" }]} /> : null}
          <fieldset>
            <legend>Consent before a note is cut</legend>
            <div className={error ? "field-error" : undefined}>
              <p className={error ? "text-clay font-bold" : "sr-only"}>{error ? "Confirm the hearing consent." : ""}</p>
              <label className="mt-2 flex gap-2" htmlFor="hearing-consent">
                <input id="hearing-consent" type="checkbox" checked={hearing} onChange={(event) => { setHearing(event.target.checked); setError(false); }} />
                KNCCI may transcribe this and use the aggregate.
              </label>
            </div>
            <label className="mt-2 flex gap-2" htmlFor="quote-consent">
              <input id="quote-consent" type="checkbox" checked={quote} onChange={(event) => setQuote(event.target.checked)} />
              KNCCI may quote me by name.
            </label>
          </fieldset>
          <button className="btn-pill mt-4" onClick={useSample}>Submit note</button>
          {recording ? <button className="btn-pill btn-pill--ghost mt-4" type="button" style={{ marginLeft: "0.5rem" }} onClick={() => { withdrawConsent(recording.id); setHearing(false); }}>Withdraw hearing consent</button> : null}
          {phase !== "idle" ? <p className="mt-3 text-sm">{phase === "cut" ? `Cut into ${sections.length} sections` : phase === "transcribed" ? "Transcribed" : "Received"}</p> : null}
        </div>
      ) : null}
      {tab === "transcripts" && revealed ? (
        <div className="mt-4 space-y-4">
          {sections.map((section) => (
            <article key={section.id}>
              <p className="font-display text-lg">{section.quoteOrig}</p>
              <p className="text-sm text-muted">{section.quoteEn}</p>
            </article>
          ))}
        </div>
      ) : null}
      {tab === "sections" ? (
        <div className="mt-4">
          {disagreement ? (
            <div className="mb-4 border border-amber p-3">
              <p>Your note says you keep bees. The form says livestock.</p>
              <button className="mt-2 btn-pill btn-pill--sm" onClick={() => confirmIdentity(member!.id, "bees")}>Use the speech</button>
              <button className="ml-2 btn-pill btn-pill--ghost btn-pill--sm" onClick={() => confirmIdentity(member!.id, "profile")}>Keep the form</button>
            </div>
          ) : null}
          {revealed ? sections.map((section) => (
            <article key={section.id} className="border-b border-line py-3">
              <p className="text-sm text-muted">{section.type}{section.issue ? ` · ${section.issue}` : ""}{section.market ? ` · ${section.market}` : ""}</p>
              <p>{section.quoteEn}</p>
              <SpanPlayer start={section.start} end={section.end} quote={section.quoteOrig} />
            </article>
          )) : <p className="text-sm text-muted">Submit a note to see it here.</p>}
        </div>
      ) : null}
      {tab === "briefings" ? (
        <div className="mt-4">
          {(() => {
            const county = member ? countyOf(member.placeId, state.gazetteer) : "";
            const countyName = state.gazetteer.find((item) => item.id === county)?.name;
            const list = state.briefings.filter((item) => {
              if (item.audience === "chamber") return false;
              if (!member) return item.audience === "members";
              const hitCounty = item.filter.county === county;
              const hitIndustry = item.filter.industry === member.sector;
              return hitCounty || hitIndustry || (!item.filter.county && !item.filter.industry && item.audience === "members");
            });
            if (list.length === 0) {
              return (
                <EmptyShell
                  structure={<Steps steps={["Consent", "Received", "Transcribed", "Counted"]} current={recording ? 2 : 0} />}
                  next="When the Chamber publishes one, it appears here without anyone's name."
                  context={`${state.briefings.length} briefings on the national desk`}
                  closest={countyName ? `Scope: ${countyName} or ${member?.sector}` : undefined}
                />
              );
            }
            return list.map((item) => (
              <article key={item.id} className="border-b border-line py-3">
                <p className="font-bold">{item.title}</p>
                <p className="text-sm text-muted">{item.at}{item.filter.county ? ` · ${item.filter.county}` : ""}{item.filter.industry ? ` · ${item.filter.industry}` : ""}</p>
                {item.lines.map((line) => <p key={line} className="text-sm">{line}</p>)}
              </article>
            ));
          })()}
        </div>
      ) : null}
    </div>
  );
}

export default function VoicePage() {
  return <Suspense><Voice /></Suspense>;
}

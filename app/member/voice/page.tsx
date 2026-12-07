"use client";

import { Suspense, useState } from "react";
import { useSearchParams } from "next/navigation";
import { SpanPlayer, Tabs } from "@/components/chrome";
import { ErrorSummary, Steps } from "@/components/civic";
import { EmptyShell, PageHeader, PortalSection } from "@/components/portal";
import { countyOf } from "@/lib/hearing";
import { marketName } from "@/lib/read";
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
    <>
      <PageHeader title="Voice" subtitle="A voice note for the Kenya National Chamber of Commerce and Industry. Speak in Kiswahili or English; complaints stay with the Chamber." />
      <Tabs current={tab} tabs={[{ id: "record", label: "Record" }, { id: "transcripts", label: "My transcripts" }, { id: "sections", label: "My sections" }, { id: "briefings", label: "Briefings" }]} />
      {tab === "record" ? (
        <PortalSection title="Record a note" desc="With your consent, the note is received, transcribed, and cut into sections.">
          <div className="voice-record">
            <p>The Chamber can then join every bee farmer, split a county by the problem people named, and keep a place problem separate from an industry problem.</p>
            <Steps steps={["Consent", "Received", "Transcribed", "Cut into sections"]} current={step} />
            {error ? <ErrorSummary errors={[{ href: "#hearing-consent", text: "Confirm that KNCCI may transcribe this note and use the aggregate" }]} /> : null}
            <fieldset className="voice-consent">
              <legend>Consent before a note is cut</legend>
              <div className={error ? "field-error" : undefined}>
                <p className={error ? "text-clay font-bold" : "sr-only"}>{error ? "Confirm the hearing consent." : ""}</p>
                <label className="flex gap-2" htmlFor="hearing-consent">
                  <input id="hearing-consent" type="checkbox" checked={hearing} onChange={(event) => { setHearing(event.target.checked); setError(false); }} />
                  KNCCI may transcribe this and use the aggregate.
                </label>
              </div>
              <label className="mt-2 flex gap-2" htmlFor="quote-consent">
                <input id="quote-consent" type="checkbox" checked={quote} onChange={(event) => setQuote(event.target.checked)} />
                KNCCI may quote me by name.
              </label>
            </fieldset>
            <div className="mt-4 flex flex-wrap items-center gap-2">
              <button className="btn-pill" onClick={useSample}>Submit note</button>
              {recording ? <button className="btn-pill btn-pill--ghost" type="button" onClick={() => { withdrawConsent(recording.id); setHearing(false); }}>Withdraw hearing consent</button> : null}
              {phase !== "idle" ? <span className="text-sm font-semibold">{phase === "cut" ? `Cut into ${sections.length} ${sections.length === 1 ? "section" : "sections"}.` : phase === "transcribed" ? "Transcribed…" : "Received…"}</span> : null}
            </div>
          </div>
        </PortalSection>
      ) : null}
      {tab === "transcripts" ? (
        <PortalSection title="My transcripts" desc="What you said, in your words and in English.">
          {revealed ? sections.map((section) => (
            <article key={section.id} className="voice-quote">
              <p className="voice-quote__orig">“{section.quoteOrig}”</p>
              <p className="voice-quote__en">{section.quoteEn}</p>
            </article>
          )) : <p className="pad-note">Submit a note on the Record tab to see the transcript here.</p>}
        </PortalSection>
      ) : null}
      {tab === "sections" ? (
        <PortalSection title="My sections" desc="How the Chamber cut your note. Each section can be played back.">
          {disagreement ? (
            <div className="portal-callout">
              <p>Your note says you keep bees. The form says livestock.</p>
              <div className="mt-2 flex flex-wrap gap-2">
                <button className="btn-pill btn-pill--sm" onClick={() => confirmIdentity(member!.id, "bees")}>Use the speech</button>
                <button className="btn-pill btn-pill--ghost btn-pill--sm" onClick={() => confirmIdentity(member!.id, "profile")}>Keep the form</button>
              </div>
            </div>
          ) : null}
          {revealed ? sections.map((section) => (
            <article key={section.id} className="voice-quote">
              <p className="meta">{[section.type, section.issue, section.market ? marketName(section.market) : null].filter(Boolean).map((part) => pretty(part!)).join(" · ")}</p>
              <p className="voice-quote__en">{section.quoteEn}</p>
              <SpanPlayer start={section.start} end={section.end} quote={section.quoteOrig} />
            </article>
          )) : <p className="pad-note">Submit a note on the Record tab to see its sections here.</p>}
        </PortalSection>
      ) : null}
      {tab === "briefings" ? (
        <PortalSection title="Briefings" desc="What the Chamber publishes back to members in your county or sector.">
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
              <article key={item.id} className="voice-quote">
                <p className="font-bold">{item.title}</p>
                <p className="meta">
                  {[item.at, item.filter.county ? state.gazetteer.find((place) => place.id === item.filter.county)?.name ?? item.filter.county : null, item.filter.industry ? pretty(item.filter.industry) : null].filter(Boolean).join(" · ")}
                </p>
                {item.lines.map((line) => <p key={line} className="text-sm">{line}</p>)}
              </article>
            ));
          })()}
        </PortalSection>
      ) : null}
    </>
  );
}

function pretty(value: string) {
  const text = value.replaceAll("_", " ");
  return text.charAt(0).toUpperCase() + text.slice(1);
}

export default function VoicePage() {
  return <Suspense><Voice /></Suspense>;
}

"use client";

import Link from "next/link";
import { Suspense, useState } from "react";
import { useSearchParams } from "next/navigation";
import { FractionButton, ISSUE_HUE, SpanPlayer, Tabs } from "@/components/chrome";
import { AtlasView } from "@/components/brief";
import { complaintSpeakers, countyOf, dominantIssue, fraction, hearingReport, inCounty, placeTest, speakers } from "@/lib/hearing";
import { offeredVolume } from "@/lib/match";
import { useSoko } from "@/lib/store";

const TABS = ["map", "industry", "place", "market", "sections", "disagreements", "beside-demand", "relations", "movement", "review", "briefing"].map((id) => ({ id, label: id.replace("-", " ") }));

function Hearing() {
  const tab = useSearchParams().get("tab") ?? "map";
  const { state, user, saveBriefing, confirmIdentity } = useSoko();
  const report = hearingReport(state.sections, state.gazetteer);
  const [county, setCounty] = useState("baringo");
  const [industry, setIndustry] = useState("honey");
  const [market, setMarket] = useState("europe");
  const [span, setSpan] = useState("A3");
  const section = state.sections.find((item) => item.id === span);
  const counties = ["machakos", "kitui", "isiolo", "baringo", "kisumu"];

  function nameOf(id: string) {
    const member = state.members.find((item) => item.id === id);
    const speakerSections = state.sections.filter((item) => item.speakerId === id);
    const home = speakerSections[0] ? countyOf(speakerSections[0].placeId, state.gazetteer) : "";
    if (user?.role === "kncci_county" && home !== user.county) return "a speaker in another county";
    return member?.name ?? id;
  }
  function names(ids: string[]) {
    return ids.map(nameOf).join(", ");
  }

  return (
    <div>
      <p className="kicker">Hearing</p>
      <h1 className="mt-2">What members said</h1>
      <p className="mt-2 max-w-2xl text-sm text-muted">Every share is counted from the sections at the moment you open the tab. One complaint counts once per speaker.</p>
      <Tabs current={tab} tabs={TABS} />
      <div className="mt-4 grid items-start gap-6 lg:grid-cols-[1fr_16rem]">
        <div>
          {tab === "map" ? (
            <>
            <ul className="grid gap-3 sm:grid-cols-2">
              {counties.map((id) => {
                const top = dominantIssue(state.sections, (section) => inCounty(section, id, state.gazetteer));
                const people = speakers(state.sections, (section) => inCounty(section, id, state.gazetteer));
                const issue = top.issues[0];
                const hit = issue ? complaintSpeakers(state.sections, issue, (section) => inCounty(section, id, state.gazetteer)) : new Set<string>();
                return (
                  <li key={id}>
                    <button className="county-tile w-full" style={{ borderLeftColor: issue ? (ISSUE_HUE[issue] ?? "#5C675F") : "#D5DBD2" }} onClick={() => setCounty(id)}>
                      <span className="font-display text-2xl">{state.gazetteer.find((place) => place.id === id)?.name}</span>
                      <span>
                        <span className="figure text-[2.2rem]">{fraction(hit, people).label}</span>
                        <span className="mt-1 block text-sm capitalize">{issue?.replaceAll("_", " ") ?? "No complaint in this county"}</span>
                        {issue ? <span className="text-sm">{placeTest(state.sections, state.gazetteer, id, issue) ? "Place problem" : "Not a place-wide pattern"}</span> : null}
                      </span>
                    </button>
                  </li>
                );
              })}
            </ul>
            <AtlasView focus="county" />
            </>
          ) : null}
          {tab === "industry" ? (
            <div>
              <div className="flex gap-3 text-sm">
                {[...new Set(state.sections.map((section) => section.industry))].map((item) => (
                  <button key={item} className={item === industry ? "font-bold" : "text-muted"} onClick={() => setIndustry(item)}>{item}</button>
                ))}
              </div>
              {industry === "honey" ? (
                <ul className="mt-4 space-y-3 text-sm">
                  <li>Speakers {report.honey.size}: {names([...report.honey])}</li>
                  <li>Roads <FractionButton fraction={report.honeyRoads} renderNames={names} />. Machakos <FractionButton fraction={report.machakosRoads} renderNames={names} />.</li>
                  <li>Certification or export documents <FractionButton fraction={report.certHoney} renderNames={names} />.</li>
                  <li><button className="text-lake underline" onClick={() => setSpan("A3")}>Play Amina’s road span</button></li>
                  <li><Link className="text-lake underline" href="/kncci/verification">Mwala’s form disagrees with the note</Link></li>
                </ul>
              ) : <p className="mt-4 text-sm">{speakers(state.sections, (section) => section.industry === industry).size} speakers.</p>}
            </div>
          ) : null}
          {tab === "place" ? (
            <div>
              <div className="flex gap-3 text-sm">{counties.map((id) => <button key={id} className={county === id ? "font-bold" : "text-muted"} onClick={() => setCounty(id)}>{id}</button>)}</div>
              <p className="mt-4 text-sm">
                {county === "baringo" ? <>Roads <FractionButton fraction={report.baringoRoads} renderNames={names} /> across {[...report.baringoIndustries].join(", ")}. Kabarnet alone is {report.kabarnetRoads.label}. This is a place problem.</> : county === "kisumu" ? <>Refrigeration <FractionButton fraction={report.kisumuCold} renderNames={names} />. {report.gulfCold.length} of those speakers also name the Gulf.</> : county === "machakos" ? <>Honey roads <FractionButton fraction={report.machakosRoads} renderNames={names} />. Not a place-wide pattern across industries.</> : "Open the sections below."}
              </p>
              <ul className="mt-3 text-sm">
                {state.sections.filter((item) => item.type === "complaint" && inCounty(item, county, state.gazetteer)).map((item) => (
                  <li key={item.id}><button className="underline" onClick={() => setSpan(item.id)}>{nameOf(item.speakerId)} · {item.industry} · {item.issue}</button></li>
                ))}
              </ul>
            </div>
          ) : null}
          {tab === "market" ? (
            <div>
              <div className="flex gap-3 text-sm">{["europe", "gulf", "domestic"].map((item) => <button key={item} className={market === item ? "font-bold" : "text-muted"} onClick={() => setMarket(item)}>{item}</button>)}</div>
              <p className="mt-4 text-sm">
                {market === "europe" ? <>Europe-facing honey {report.europeHoney.size}. Certification complaint <FractionButton fraction={report.europeBlocked} renderNames={names} />.</> : market === "gulf" ? "Fish sections that name the Gulf also name refrigeration." : `Domestic speakers ${report.domestic.size}. Roads among them ${report.domesticRoads.size}.`}
              </p>
            </div>
          ) : null}
          {tab === "sections" ? (
            <ul className="mt-2 divide-y divide-line text-sm">
              {state.sections.map((item) => <li key={item.id} className="py-2"><button onClick={() => setSpan(item.id)}>{item.id} · {nameOf(item.speakerId)} · {item.type}{item.issue ? ` · ${item.issue}` : ""}</button></li>)}
            </ul>
          ) : null}
          {tab === "disagreements" ? (
            <ul className="mt-4 space-y-3">
              {state.disagreements.map((row) => (
                <li key={row.id} className="border border-line p-3">
                  <p>{state.members.find((member) => member.id === row.memberId)?.name}: form says {row.profileValue}, speech says {row.speechValue}. {row.status}.</p>
                  {row.status === "open" ? <button className="mt-2 bg-acacia px-3 py-1 text-sm text-white" onClick={() => confirmIdentity(row.memberId, "bees")}>Confirm bees</button> : null}
                </li>
              ))}
            </ul>
          ) : null}
          {tab === "beside-demand" ? (
            <div className="mt-4 max-w-xl text-sm leading-relaxed">
              <p>Elena Vogt asks for 2,000 kg of organic, Fairtrade honey.</p>
              <p className="mt-2">Kitui Blossom can offer {offeredVolume(state.members.find((member) => member.id === "kitui-blossom")!)} kg with both certificates verified.</p>
              <p className="mt-2">Savanna Gold said about {state.sections.find((item) => item.id === "A2")?.fact?.value} kg. Organic is in progress and Fairtrade has not started.</p>
              <p className="mt-2">Isiolo Drylands asked for a mentor. That section is not a match.</p>
              <button className="mt-3 text-lake underline" onClick={() => setSpan("A4")}>Play the certificate span</button>
            </div>
          ) : null}
          {tab === "relations" ? <p className="mt-4 text-sm">Kabarnet Milk names roads and spoilage in the same note. The spoilage section stays with the road, not as a second road vote.</p> : null}
          {tab === "movement" ? <p className="mt-4 text-sm">This sample is one moment. A later corpus can show an issue that was rare and then appears in many new notes.</p> : null}
          {tab === "review" ? <p className="mt-4 text-sm">{state.sections.filter((item) => item.correctedFrom).length} label corrections. None in the fresh seed.</p> : null}
          {tab === "briefing" ? (
            <div className="mt-4 text-sm">
              <p>Baringo roads {report.baringoRoads.label}. Kisumu refrigeration {report.kisumuCold.label}. Europe honey certification {report.europeBlocked.label}.</p>
              <button className="mt-3 bg-acacia px-3 py-1 text-white" onClick={() => saveBriefing("Hearing", { county, industry, market }, [report.baringoRoads.label, report.kisumuCold.label, report.europeBlocked.label])}>Save briefing</button>
              <p className="mt-2 text-muted">{state.briefings.length} saved.</p>
            </div>
          ) : null}
        </div>
        <aside className="border border-line bg-white p-5 text-sm lg:sticky lg:top-6">
          <p className="text-muted">Span</p>
          {section ? (
            <>
              <p className="mt-2 font-bold">{nameOf(section.speakerId)} · {section.id}</p>
              <p className="mt-2">{section.quoteEn}</p>
              <SpanPlayer start={section.start} end={section.end} quote={section.quoteOrig} />
            </>
          ) : <p className="mt-2">Choose a section.</p>}
        </aside>
      </div>
    </div>
  );
}

export default function HearingPage() {
  return <Suspense><Hearing /></Suspense>;
}

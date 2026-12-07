"use client";

import { Funnel, PageHeader, PortalSection, StatCard } from "@/components/portal";
import { countyOf, speakers } from "@/lib/hearing";
import { speakerName } from "@/lib/read";
import { useSoko } from "@/lib/store";

const VISIBILITY = [
  { role: "National secretariat", names: "All counties, when hearing consented", quotes: "When quote-by-name consented", contacts: "After introduction accepted; not on buyer pages" },
  { role: "County officer", names: "Own county only; other counties as counts", quotes: "Own county when consented", contacts: "Own county members after introduction" },
  { role: "Member", names: "Own file and own speech", quotes: "Own sections", contacts: "Counterparty only after both accept" },
  { role: "Buyer / investor", names: "Never from hearing", quotes: "Never from hearing", contacts: "Only after introduction; commercial talk off-platform" },
  { role: "Public market", names: "Published business names only", quotes: "No voice on market pages", contacts: "Enquiry form only" },
] as const;

export default function GovernancePage() {
  const { state, user } = useSoko();
  const recordings = state.recordings;
  const hearing = recordings.filter((item) => item.consent.hearing).length;
  const named = recordings.filter((item) => item.consent.quoteByName).length;
  const clip = recordings.filter((item) => item.consent.publicClip).length;
  const counties = state.gazetteer.filter((place) => place.level === "county");
  const reviewed = state.sections.filter((section) => section.reviewed).length;

  return (
    <>
      <PageHeader title="Governance" subtitle="Consent is three separate flags. A county officer sees names only inside their county. Voice never reaches a buyer page." />
      <div className="portal-metrics">
        <StatCard label="Recordings" value={recordings.length} context={`${hearing} consented to hearing`} />
        <StatCard label="Quote by name" value={named} context={`${recordings.length - named} withheld the name`} tone="gold" />
        <StatCard label="Public clip" value={clip} context="Separate from being heard" tone={clip ? "gold" : "lime"} />
        <StatCard label="Speakers" value={speakers(state.sections, () => true).size} context={`${state.sections.length} sections · ${reviewed} reviewed`} href="/kncci/hearing" />
      </div>
      <PortalSection title="Consent funnel" desc="Hearing, a named quote, and a public clip are not the same permission.">
        <Funnel
          segments={[
            { id: "recorded", label: "Recorded", count: recordings.length },
            { id: "hearing", label: "Heard by Chamber", count: hearing },
            { id: "name", label: "Quote by name", count: named },
            { id: "clip", label: "Public clip", count: clip },
          ]}
        />
      </PortalSection>
      <PortalSection title="Who sees what" desc="Short rules for names, quotes and contacts across roles.">
        <div className="table-wrap">
          <table className="obj-table">
            <thead>
              <tr>
                <th>Role</th>
                <th>Names</th>
                <th>Quotes</th>
                <th>Contacts</th>
              </tr>
            </thead>
            <tbody>
              {VISIBILITY.map((row) => (
                <tr key={row.role}>
                  <td>{row.role}</td>
                  <td>{row.names}</td>
                  <td>{row.quotes}</td>
                  <td>{row.contacts}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </PortalSection>
      <PortalSection title="What each recording allowed" desc="Three consent flags per recording.">
        <div className="table-wrap">
          <table className="obj-table">
            <thead>
              <tr>
                <th>Recording</th>
                <th>Speaker</th>
                <th>Language</th>
                <th>Hearing</th>
                <th>Name</th>
                <th>Public clip</th>
              </tr>
            </thead>
            <tbody>
              {recordings.map((recording) => (
                <tr key={recording.id}>
                  <td className="mono">{recording.id}</td>
                  <td>{speakerName(recording.speakerId, state.sections, state.members, state.gazetteer, user)}</td>
                  <td>{recording.language}</td>
                  <td>{recording.consent.hearing ? "Yes" : "No"}</td>
                  <td>{recording.consent.quoteByName ? "Yes" : "No"}</td>
                  <td>{recording.consent.publicClip ? "Yes" : "No"}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </PortalSection>
      <PortalSection title="Who can be named" desc="Outside a county officer’s county, the cell is a count of speakers, not their names.">
        <div className="table-wrap">
          <table className="obj-table">
            <thead>
              <tr>
                <th>County</th>
                <th>Speakers</th>
                <th>Visible as</th>
              </tr>
            </thead>
            <tbody>
              {counties.map((place) => {
                const ids = [...speakers(state.sections, (section) => countyOf(section.placeId, state.gazetteer) === place.id)];
                const masked = user?.role === "kncci_county" && place.id !== user.county;
                return (
                  <tr key={place.id}>
                    <td>{place.name}</td>
                    <td className="num">{ids.length}</td>
                    <td>
                      {ids.length === 0
                        ? "—"
                        : masked
                          ? `${ids.length} speakers`
                          : ids.map((id) => speakerName(id, state.sections, state.members, state.gazetteer, user)).join(", ")}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </PortalSection>
    </>
  );
}
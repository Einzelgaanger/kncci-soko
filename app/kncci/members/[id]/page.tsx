"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { StatusChip } from "@/components/chrome";
import { PageHeader, PortalSection, StatCard } from "@/components/portal";
import { partyNameFor, viewerOf } from "@/lib/access";
import { countyOf } from "@/lib/hearing";
import { readinessStage, scoreBusiness } from "@/lib/match";
import { MARKET_NAMES, MONTH_NAMES as MONTHS, monthlyKg, placePath, speakerName, stageLabel, verifiedDocs } from "@/lib/read";
import { useSoko } from "@/lib/store";

export default function MemberFile() {
  const params = useParams<{ id: string }>();
  const { state, user } = useSoko();
  const member = state.members.find((item) => item.id === params.id);
  if (!member) return <p className="pad-note">No member file.</p>;
  const notes = state.sections.filter((section) => section.speakerId === member.id);
  const intros = state.introRequests.filter((item) => item.memberIds.includes(member.id));
  const disagreements = state.disagreements.filter((row) => row.memberId === member.id);
  const fits = state.requirements.filter((item) => item.status === "active" && (item.productFamily === member.sector || member.products.some((product) => product.name.toLowerCase().includes(item.productFamily)))).map((item) => ({ item, fit: scoreBusiness(member, item), party: state.counterparties.find((party) => party.id === item.counterpartyId) }));
  const sameCounty = state.members.filter((item) => item.id !== member.id && countyOf(item.placeId, state.gazetteer) === countyOf(member.placeId, state.gazetteer));
  const homeCounty = countyOf(member.placeId, state.gazetteer);
  const outside = user?.role === "kncci_county" && user.county !== homeCounty;
  const chapter = state.gazetteer.find((place) => place.id === homeCounty)?.name ?? "that county";

  return (
    <>
      <PageHeader title={member.name} subtitle={`${placePath(member.placeId, state.gazetteer)} · ${member.sector} · ${member.published ? "published" : "unpublished"}`} />
      <div className="portal-metrics">
        <StatCard label="Monthly volume" value={monthlyKg(member).toLocaleString("en-GB")} detail="kg on the file" />
        <StatCard label="Readiness" value={stageLabel(member)} detail={`Stage ${readinessStage(member)} of 2`} tone={member.kncciFlag ? "gold" : "lime"} />
        <StatCard label="Documents verified" value={`${verifiedDocs(member)}/${member.documents.length}`} />
        <StatCard label="Speech sections" value={outside ? "—" : notes.length} detail={outside ? `Speech is held by the ${chapter} chapter.` : `${new Set(notes.map((section) => section.type)).size} kinds`} href="/kncci/hearing" />
      </div>
      <PortalSection title="Object" desc="The fields an introduction decision actually reads.">
        <div className="prop-grid wide">
          <div className="prop"><span>Record</span><strong className="mono">{member.id}</strong></div>
          <div className="prop"><span>Contact</span><strong>{user?.role === "kncci_county" && countyOf(member.placeId, state.gazetteer) !== user.county ? `Held by the ${state.gazetteer.find((place) => place.id === countyOf(member.placeId, state.gazetteer))?.name ?? "county"} chapter and the secretariat.` : member.contact}</strong></div>
          <div className="prop"><span>Markets</span><strong>{member.targetMarkets.map((market) => MARKET_NAMES[market] ?? market).join(", ") || "—"}</strong></div>
          <div className="prop"><span>Export experience</span><strong>{member.exportExperience.join(", ") || "None on file"}</strong></div>
          <div className="prop"><span>Aggregation</span><strong>{member.aggregationOpen ? "Open" : "Not offered"}</strong></div>
          <div className="prop"><span>Mentorship</span><strong>{member.mentorshipSought ? "Sought" : "Not sought"}</strong></div>
          <div className="prop"><span>Investment</span><strong>{member.seekingInvestment ? `${member.seekingInvestment.instrument} · ${member.seekingInvestment.band}` : "Not raising"}</strong></div>
          <div className="prop"><span>Peers in county</span><strong>{sameCounty.length}</strong></div>
        </div>
      </PortalSection>
      <PortalSection title="Documents" desc="Status is the document. The file is not an open archive.">
        <div className="table-wrap">
          <table className="obj-table">
            <thead><tr><th>Type</th><th>Status</th><th>Expiry</th><th>File</th></tr></thead>
            <tbody>
              {member.documents.map((document) => (
                <tr key={document.type}>
                  <td>{document.type}</td>
                  <td><StatusChip status={document.status} /></td>
                  <td className="mono">{document.expiry ?? "—"}</td>
                  <td className="mono">{document.fileName ?? "—"}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </PortalSection>
      <PortalSection title="Products" desc="Volume, minimum, and the months the product is offered.">
        <div className="table-wrap">
          <table className="obj-table">
            <thead><tr><th>Product</th><th>kg / month</th><th>Minimum</th><th>Season months</th></tr></thead>
            <tbody>
              {member.products.map((product) => (
                <tr key={product.id}>
                  <td>{product.name}</td>
                  <td className="num">{product.monthlyVolume?.toLocaleString("en-GB") ?? "—"} {product.unit}</td>
                  <td className="num">{product.minQty?.toLocaleString("en-GB") ?? "—"}</td>
                  <td>{product.seasonMonths.map((month) => MONTHS[month - 1] ?? month).join(", ") || "—"}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </PortalSection>
      <PortalSection title="Linked demand" desc="Active requirements in this product family, scored with the same rules as the assistant.">
        {fits.length === 0 ? <p className="pad-note">No active requirement in this family.</p> : (
          <div className="table-wrap">
            <table className="obj-table">
              <thead><tr><th>Counterparty</th><th>Ask</th><th>Score</th><th>Gate</th><th>Why</th></tr></thead>
              <tbody>
                {fits.map(({ item, fit, party }) => (
                  <tr key={item.id}>
                    <td>{party ? <Link href="/kncci/counterparties">{partyNameFor(viewerOf(user), party, state)}</Link> : item.counterpartyId}</td>
                    <td>{item.monthlyVolume.toLocaleString("en-GB")} {item.unit} · {item.certificates.join(", ") || "no certificate named"}</td>
                    <td className="num">{fit.score}</td>
                    <td>{fit.gated ? "Closed" : "Open"}</td>
                    <td>{fit.reasons.join(" ")}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </PortalSection>
      <PortalSection title="Speech behind the file" desc="A county officer sees another county’s speaker as a count, not a name.">
        {outside ? <p className="pad-note">Speech is held by the {chapter} chapter.</p> : notes.length === 0 ? <p className="pad-note">No section is tied to this file.</p> : notes.map((section) => (
          <article key={section.id} className="evidence">
            <p className="meta">{section.id} · {section.type} · {section.industry} · confidence {section.confidence} · {section.start}s–{section.end}s</p>
            <p>{section.quoteEn}</p>
            <p className="meta">{speakerName(section.speakerId, state.sections, state.members, state.gazetteer, user)} · {placePath(section.placeId, state.gazetteer)}{section.issue ? ` · ${section.issue.replaceAll("_", " ")}` : ""}</p>
          </article>
        ))}
      </PortalSection>
      <PortalSection title="Introductions and disagreements" desc="The chamber holds the request. The conversation continues off the platform.">
        {intros.length === 0 && disagreements.length === 0 ? <p className="pad-note">None linked.</p> : null}
        {intros.map((intro) => (
          <article key={intro.id} className="evidence">
            <p className="meta">{intro.id} · {intro.status.replaceAll("_", " ")} · {intro.purpose}</p>
            <p>{intro.message}</p>
          </article>
        ))}
        {disagreements.map((row) => (
          <article key={row.id} className="evidence">
            <p className="meta">{row.kind} · {row.status} · section {row.sectionId}</p>
            <p>Profile says {row.profileValue}. Speech says {row.speechValue}.</p>
          </article>
        ))}
      </PortalSection>
    </>
  );
}

"use client";

import Link from "next/link";
import { PageHeader, PortalSection, StatCard } from "@/components/portal";
import { namedInNote } from "@/lib/invest";
import { countyOf } from "@/lib/hearing";
import { readinessStage } from "@/lib/match";
import { monthlyKg, placePath, verifiedDocs } from "@/lib/read";
import { useSoko } from "@/lib/store";

export default function PeersPage() {
  const { state, user, proposeConnection } = useSoko();
  const member = state.members.find((item) => item.id === user?.memberId);
  if (!member) return null;
  const county = countyOf(member.placeId, state.gazetteer);
  const peers = state.members.filter((item) => item.id !== member.id && item.published && (item.sector === member.sector || countyOf(item.placeId, state.gazetteer) === county));
  const sameSector = peers.filter((item) => item.sector === member.sector);
  const sameCounty = peers.filter((item) => countyOf(item.placeId, state.gazetteer) === county);
  return (
    <>
      <PageHeader title="Peers" subtitle="Published businesses in the same sector or the same county. Volume is theirs, not a ranking of who should be introduced." />
      <div className="portal-metrics">
        <StatCard label="Peers" value={peers.length} />
        <StatCard label="Same sector" value={sameSector.length} detail={`${member.sector[0].toUpperCase()}${member.sector.slice(1)}`} />
        <StatCard label="Same county" value={sameCounty.length} />
        <StatCard label="Open to aggregate" value={peers.filter((item) => item.aggregationOpen).length} tone="gold" />
      </div>
      <PortalSection title="Beside you" desc={`Your file is ${monthlyKg(member).toLocaleString("en-GB")} kg. The difference is their published volume minus yours.`}>
        <div className="table-wrap">
          <table className="obj-table">
            <thead><tr><th>Business</th><th>Link</th><th>Place</th><th>kg / month</th><th>Versus you</th><th>Docs</th><th>Stage</th><th>Notes</th></tr></thead>
            <tbody>
              {peers.map((peer) => {
                const kg = monthlyKg(peer);
                const delta = kg - monthlyKg(member);
                const link = [peer.sector === member.sector ? "Same sector" : null, countyOf(peer.placeId, state.gazetteer) === county ? "Same county" : null].filter(Boolean).join(", ");
                const named = namedInNote(member.id, peer, state.sections, (placeId) => countyOf(placeId, state.gazetteer));
                return (
                  <tr key={peer.id}>
                    <td><Link href={`/business/${peer.id}`}>{peer.name}</Link>{named ? <span className="block text-xs">Named in your note</span> : null}{named ? <button className="btn-pill btn-pill--sm" style={{ marginTop: "0.35rem" }} onClick={() => proposeConnection(peer.id, named.id, named.quoteEn)}>Ask the Chamber to connect us</button> : null}</td>
                    <td>{link}</td>
                    <td>{placePath(peer.placeId, state.gazetteer)}</td>
                    <td className="num">{kg.toLocaleString("en-GB")}</td>
                    <td className="num">{delta > 0 ? "+" : ""}{delta.toLocaleString("en-GB")}</td>
                    <td className="num">{verifiedDocs(peer)}/{peer.documents.length}</td>
                    <td className="num">{readinessStage(peer)}</td>
                    <td>{[peer.aggregationOpen ? "Open to aggregate" : null, peer.mentorshipSought ? "Seeking a mentor" : null].filter(Boolean).join(", ") || "—"}</td>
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

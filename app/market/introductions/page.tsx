"use client";

import Link from "next/link";
import { canSeeMemberContact } from "@/lib/access";
import { EmptyShell, NextActor, PageHeader, PortalSection, StatCard } from "@/components/portal";
import { useSoko } from "@/lib/store";

export default function MarketIntroductions() {
  const { state, user } = useSoko();
  const mine = state.introRequests.filter((item) => item.counterpartyId === user?.counterpartyId);
  const open = mine.filter((item) => item.status === "introduced" || item.status === "continuing").length;
  return (
    <>
      <PageHeader title="Introductions" subtitle="Contact stays closed until the Chamber marks the introduction. After that, you continue directly. This desk keeps the status only." />
      <div className="portal-metrics">
        <StatCard label="On this desk" value={mine.length} />
        <StatCard label="Contact open" value={open} tone="lime" />
        <StatCard label="Still with the Chamber" value={mine.length - open} tone="gold" />
        <StatCard label="Ask again" value="Assistant" href="/market/assistant" />
      </div>
      <PortalSection title="Requests" desc="Ask from the assistant. The Chamber sends the request on.">
        {mine.length === 0 ? (
          <EmptyShell
            structure={<div className="prop-grid"><div className="prop"><span>Status</span><strong>Not started</strong></div></div>}
            next={<>Build a shortlist on <NextActor href="/market/assistant">Assistant</NextActor>.</>}
            context={`${state.introRequests.length} requests on the Chamber floor`}
          />
        ) : null}
        {mine.map((intro) => {
          const requirement = state.requirements.find((item) => item.id === intro.requirementId);
          const visible = canSeeMemberContact(intro);
          return (
            <article key={intro.id} className="evidence">
              <p className="meta">{intro.id} · {intro.status.replaceAll("_", " ")} · {intro.purpose}</p>
              <p>{intro.message}</p>
              <div className="prop-grid">
                <div className="prop"><span>Requirement</span><strong>{requirement ? `${requirement.monthlyVolume.toLocaleString("en-GB")} ${requirement.unit} ${requirement.productFamily}` : "Not linked"}</strong></div>
                <div className="prop"><span>Contact</span><strong>{visible ? "Open" : "Held by the Chamber"}</strong></div>
              </div>
              <div className="table-wrap">
                <table className="obj-table">
                  <thead><tr><th>Business</th><th>Sector</th><th>Accepted</th><th>Contact</th></tr></thead>
                  <tbody>
                    {intro.memberIds.map((id) => {
                      const member = state.members.find((item) => item.id === id);
                      return (
                        <tr key={id}>
                          <td>{member ? <Link href={`/market/business/${member.id}`}>{member.name}</Link> : id}</td>
                          <td className="capitalize">{member?.sector ?? "—"}</td>
                          <td>{intro.memberAccepted?.[id] ? "Yes" : "Not yet"}</td>
                          <td>{visible ? member?.contact : "Hidden"}</td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
              {visible ? <p>Continue directly. The Chamber keeps the status only.</p> : null}
            </article>
          );
        })}
      </PortalSection>
    </>
  );
}

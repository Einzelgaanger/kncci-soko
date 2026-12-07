"use client";

import Link from "next/link";
import { canSeeMemberContact } from "@/lib/access";
import { StatusChip } from "@/components/chrome";
import { Steps } from "@/components/civic";
import { EmptyShell, NextActor, PageHeader, PortalSection, StatCard } from "@/components/portal";
import { useSoko } from "@/lib/store";

const FLOW = ["Requested", "Reviewing", "Awaiting member", "Introduced"];

function stepFor(status: string) {
  if (status === "reviewing") return 1;
  if (status === "awaiting_member") return 2;
  if (status === "introduced" || status === "continuing" || status === "closed") return 3;
  return 0;
}

export default function MarketIntroductions() {
  const { state, user } = useSoko();
  const party = state.counterparties.find((item) => item.id === user?.counterpartyId);
  const mine = state.introRequests.filter((item) => item.counterpartyId === user?.counterpartyId);
  const open = mine.filter((item) => item.status === "introduced" || item.status === "continuing").length;
  return (
    <>
      <PageHeader title="Introductions" subtitle="Contact stays closed until the Chamber marks the introduction. After that, you continue directly. This desk keeps the status only." />
      <div className="portal-metrics">
        <StatCard label="On this desk" value={mine.length} />
        <StatCard label="Contact open" value={open} tone="lime" />
        <StatCard label="Still with the Chamber" value={mine.length - open} tone="gold" />
        {party?.type === "partner" ? (
          <StatCard label="Offer again" value="Mentorship" href="/market/mentorship" />
        ) : party?.type === "investor" ? (
          <StatCard label="Ask again" value="Openings" href="/market/discover?tab=investment" />
        ) : (
          <StatCard label="Ask again" value="Assistant" href="/market/assistant" />
        )}
      </div>
      <PortalSection title="Requests" desc="Ask from the assistant. The Chamber sends the request on.">
        {mine.length === 0 ? (
          <EmptyShell
            structure={<Steps steps={FLOW} current={0} />}
            next={party?.type === "partner"
              ? <>Offer hours on <NextActor href="/market/mentorship">Mentorship</NextActor>.</>
              : party?.type === "investor"
                ? <>Ask about a raise on <NextActor href="/market/discover?tab=investment">Investment openings</NextActor>.</>
                : <>Build a shortlist on <NextActor href="/market/assistant">Assistant</NextActor>.</>}
            context={`${state.introRequests.length} ${state.introRequests.length === 1 ? "request" : "requests"} on the Chamber floor`}
          />
        ) : null}
        {mine.map((intro) => {
          const requirement = state.requirements.find((item) => item.id === intro.requirementId);
          const visible = canSeeMemberContact(intro);
          return (
            <article key={intro.id} className="intro-card">
              <div className="intro-card__head">
                <div>
                  <h3 className="first-letter:uppercase">{intro.purpose.replaceAll("_", " ")} request</h3>
                  <p className="meta">{intro.id}{requirement ? ` · ${requirement.monthlyVolume.toLocaleString("en-GB")} ${requirement.unit} ${requirement.productFamily} a month` : ""}</p>
                </div>
                <StatusChip status={intro.status} />
              </div>
              <Steps steps={FLOW} current={stepFor(intro.status)} />
              {intro.message ? <p className="intro-card__message">{intro.message}</p> : null}
              <p className="intro-card__note">{visible ? "Contact is open. Continue directly; the Chamber keeps the status only." : "Contact is held by the Chamber until the introduction is made."}</p>
              <div className="table-wrap mt-3">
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
            </article>
          );
        })}
      </PortalSection>
    </>
  );
}

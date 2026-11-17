"use client";

import Link from "next/link";
import { StatusChip } from "@/components/chrome";
import { PageHeader, PortalSection, StatCard } from "@/components/portal";
import { useSoko } from "@/lib/store";

export default function MemberHome() {
  const { state, user } = useSoko();
  const member = state.members.find((item) => item.id === user?.memberId);
  const intros = state.introRequests.filter((item) => item.memberIds.includes(member?.id ?? ""));
  const waiting = intros.filter((item) => item.status === "awaiting_member");
  const openDisagreement = state.disagreements.find((item) => item.memberId === member?.id && item.status === "open");
  const place = state.gazetteer.find((item) => item.id === member?.placeId);
  const verified = member?.documents.filter((document) => document.status === "verified").length ?? 0;
  return (
    <>
      <PageHeader title={member?.name ?? "Your business"} subtitle={`${member?.name ?? "This member"} publishes from ${place?.name ?? "Kenya"}. Buyers can read the file. Private contact opens only after the Kenya National Chamber of Commerce and Industry makes an introduction.`} />
      <div className="portal-metrics">
        <StatCard label="Introductions waiting" value={waiting.length} href="/member/introductions" />
        <StatCard label="Offerings" value={member?.products.length ?? 0} tone="gold" href="/member/offerings" />
        <StatCard label="Documents verified" value={verified} tone="forest" href="/member/profile?tab=licences" />
      </div>
      {openDisagreement ? (
        <Link href="/member/voice?tab=sections" className="portal-callout">
          <strong>Your note says you keep bees.</strong>
          <span> The form says {openDisagreement.profileValue}. The recording says {openDisagreement.speechValue}. Answer on the voice page.</span>
        </Link>
      ) : null}
      <div className="desk-split">
        <PortalSection title="Documents" desc="Status on the public file. Buyers see the status, not the scan.">
          {(member?.documents ?? []).map((document) => (
            <div key={document.type} className="desk-row">
              <span>{document.type}</span>
              <StatusChip status={document.status} />
            </div>
          ))}
        </PortalSection>
        <PortalSection title="Introductions" desc="The chamber holds the request until you accept.">
          {intros.length === 0 ? (
            <p className="desk-empty">No buyer has asked for you yet.</p>
          ) : (
            intros.map((item) => (
              <Link key={item.id} href="/member/introductions" className="desk-row">
                <span>{item.purpose}</span>
                <StatusChip status={item.status} />
              </Link>
            ))
          )}
        </PortalSection>
      </div>
    </>
  );
}

"use client";

import Link from "next/link";
import { InquiryCard } from "@/components/records";
import { PageIntro, Stat } from "@/components/ui";
import { useSoko } from "@/lib/store";

export default function MemberHome() {
  const { sessionBusiness, inquiries } = useSoko();
  const mine = inquiries.filter((item) => item.businessId === sessionBusiness.id);
  const waiting = mine.filter((item) => item.status === "new");
  const introduced = mine.filter((item) => item.status !== "new" && item.status !== "closed");

  return (
    <div>
      <PageIntro
        kicker="Member profile"
        title={`${sessionBusiness.name}`}
        lede="Buyers and investors see this profile on the marketplace. KNCCI introduces them. You continue the conversation directly."
        action={
          <Link href={`/seller/${sessionBusiness.id}`} className="rounded-full bg-pine px-4 py-2 text-sm text-cream">
            View public profile
          </Link>
        }
      />
      <div className="grid gap-3 sm:grid-cols-3">
        <Stat label="Offerings on the profile" value={String(sessionBusiness.products.length)} note="What buyers can read" />
        <Stat label="Awaiting introduction" value={String(waiting.length)} note="Hidden until KNCCI connects you" />
        <Stat label="Introduced" value={String(introduced.length)} note="Continue directly with them" />
      </div>
      <h2 className="mb-3 mt-8 font-display text-3xl">Introductions</h2>
      {mine.length === 0 ? (
        <p className="text-sm text-muted">No requests for this business yet.</p>
      ) : (
        <div className="space-y-4">
          {mine.map((inquiry) => (
            <InquiryCard key={inquiry.id} inquiry={inquiry} audience="business" />
          ))}
        </div>
      )}
    </div>
  );
}

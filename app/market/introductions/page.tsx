"use client";

import { InquiryCard } from "@/components/records";
import { PageIntro } from "@/components/ui";
import { useSoko } from "@/lib/store";

export default function IntroductionsPage() {
  const { inquiries, actor } = useSoko();
  const mine = inquiries.filter((item) => item.actorId === actor.id);
  return (
    <div>
      <PageIntro
        kicker={actor.org}
        title="Introductions KNCCI is holding for you."
        lede="KNCCI holds the request until the secretariat introduces you. After that, you continue directly with the business."
      />
      {mine.length === 0 ? (
        <p className="text-sm text-muted">No requests yet. Open a member and ask KNCCI to introduce you.</p>
      ) : (
        <div className="space-y-4">
          {mine.map((inquiry) => (
            <InquiryCard key={inquiry.id} inquiry={inquiry} audience="market" />
          ))}
        </div>
      )}
    </div>
  );
}

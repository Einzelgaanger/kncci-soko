"use client";

import { InquiryCard } from "@/components/records";
import { PageIntro } from "@/components/ui";
import { useSoko } from "@/lib/store";

export default function OpportunitiesPage() {
  const { inquiries, sessionBusiness } = useSoko();
  const mine = inquiries.filter((item) => item.businessId === sessionBusiness.id);
  return (
    <div>
      <PageIntro
        kicker="Opportunities"
        title="Requests that come through the chamber."
        lede="A new request stays sealed until KNCCI makes the introduction. After that, you continue directly with the buyer or investor."
      />
      <div className="space-y-4">
        {mine.map((inquiry) => (
          <InquiryCard key={inquiry.id} inquiry={inquiry} audience="business" />
        ))}
      </div>
    </div>
  );
}

"use client";

import Link from "next/link";
import { BusinessCard } from "@/components/records";
import { Button, PageIntro } from "@/components/ui";
import { useSoko } from "@/lib/store";

export default function ShortlistPage() {
  const { businesses, shortlist, toggleShortlist } = useSoko();
  const chosen = businesses.filter((business) => shortlist.includes(business.id));
  return (
    <div>
      <PageIntro
        kicker="Shortlist"
        title="Names you want to come back to."
        lede="A shortlist is private to this desk until you ask KNCCI for an introduction."
      />
      {chosen.length === 0 ? (
        <p className="text-sm text-muted">
          Nothing saved yet. <Link className="text-canopy" href="/market/assistant">Start from the assistant</Link> or open a member from Discover.
        </p>
      ) : (
        <div className="space-y-4">
          {chosen.map((business) => (
            <div key={business.id}>
              <BusinessCard business={business} href={`/market/business/${business.id}`} />
              <Button tone="ghost" className="mt-2" onClick={() => toggleShortlist(business.id)}>
                Remove
              </Button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

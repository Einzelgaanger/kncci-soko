"use client";

import { useState } from "react";
import { PageIntro, Panel, Pill, fieldClass, Button } from "@/components/ui";
import { verificationLabel } from "@/lib/format";
import { readiness } from "@/lib/match";
import { useSoko } from "@/lib/store";
import type { Verification } from "@/lib/types";

const actions: { status: Verification; label: string }[] = [
  { status: "verified", label: "Verify" },
  { status: "pending", label: "Mark pending" },
  { status: "needs-info", label: "Ask for information" },
];

export default function MembersPage() {
  const { businesses, setVerification } = useSoko();
  const [query, setQuery] = useState("");
  const filtered = businesses.filter((business) => {
    const hay = `${business.name} ${business.sector} ${business.county} ${business.town}`.toLowerCase();
    return hay.includes(query.toLowerCase());
  });

  return (
    <div>
      <PageIntro
        kicker="Members"
        title="Who is allowed to be introduced."
        lede="Verification is a chamber decision. A buyer can still see a pending profile, and the match will say the membership is not confirmed."
      />
      <input className={`${fieldClass} mb-4`} placeholder="Search by name, sector or county" value={query} onChange={(event) => setQuery(event.target.value)} />
      <div className="space-y-3">
        {filtered.map((business) => {
          const ready = readiness(business);
          const missing = business.documents.filter((doc) => doc.status !== "verified").length;
          return (
            <Panel key={business.id}>
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <p className="text-[11px] uppercase tracking-[0.16em] text-brassink">{business.sector}</p>
                  <h2 className="font-display text-2xl">{business.name}</h2>
                  <p className="text-sm text-muted">
                    {business.town}, {business.county} · Readiness {ready.score} · {missing} documents not yet verified
                  </p>
                </div>
                <Pill tone={business.verified === "verified" ? "good" : business.verified === "pending" ? "brass" : "clay"}>
                  {verificationLabel(business.verified)}
                </Pill>
              </div>
              <p className="mt-3 text-sm leading-relaxed">{business.summary}</p>
              <div className="mt-4 flex flex-wrap gap-2">
                {actions.map((action) => (
                  <Button
                    key={action.status}
                    tone={business.verified === action.status ? "primary" : "ghost"}
                    onClick={() => setVerification(business.id, action.status)}
                  >
                    {action.label}
                  </Button>
                ))}
              </div>
            </Panel>
          );
        })}
      </div>
    </div>
  );
}

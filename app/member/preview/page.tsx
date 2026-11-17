"use client";

import { Suspense } from "react";
import { useSearchParams } from "next/navigation";
import { Tabs } from "@/components/chrome";
import { partyLabel } from "@/lib/access";
import { rankFor } from "@/lib/match";
import { useSoko } from "@/lib/store";

function Preview() {
  const tab = useSearchParams().get("tab") ?? "fit";
  const { state, user } = useSoko();
  const member = state.members.find((item) => item.id === user?.memberId);
  const requirement = state.requirements.find((item) => item.id === "R-ELENA");
  const ranked = requirement ? rankFor(state.members, requirement) : [];
  const place = ranked.findIndex((row) => row.member.id === member?.id);
  const elena = state.counterparties.find((item) => item.id === "elena");
  return (
    <div>
      <h1 className="font-display text-4xl">How buyers see you</h1>
      <Tabs current={tab} tabs={[{ id: "public", label: "Public" }, { id: "buyer", label: "Signed-in buyer" }, { id: "after", label: "After introduction" }, { id: "fit", label: "Fit check" }]} />
      {tab === "fit" && member && requirement && elena ? (
        <p className="mt-4 max-w-xl leading-relaxed">
          {partyLabel(elena)} is asking for {requirement.text}. You rank {place + 1} of {ranked.length}. {member.documents.find((document) => document.type === "Fairtrade")?.status === "verified" ? "Fairtrade is verified." : "Fairtrade not started."}
        </p>
      ) : null}
      {tab !== "fit" ? <p className="mt-4 text-sm text-muted">The public page shows the offer and document status. Contact details appear only after KNCCI introduces you. Voice never appears here.</p> : null}
    </div>
  );
}

export default function PreviewPage() {
  return <Suspense><Preview /></Suspense>;
}

"use client";

import type { ReactNode } from "react";
import { DeskGate, Shell } from "@/components/shell";
import { actors } from "@/lib/data";
import { kindLabel } from "@/lib/format";
import { useSoko } from "@/lib/store";

const items = [
  { href: "/market", label: "Discover" },
  { href: "/market/assistant", label: "Match" },
  { href: "/market/shortlist", label: "Shortlist" },
  { href: "/market/introductions", label: "Introductions" },
  { href: "/market/floor", label: "Event floor" },
  { href: "/", label: "Marketplace" },
];

function Note() {
  const { actorId, setActor, actor } = useSoko();
  return (
    <label className="block text-xs text-cream/80">
      Signed in as
      <select
        value={actorId}
        onChange={(event) => setActor(event.target.value)}
        className="mt-1 w-full rounded-xl border border-white/10 bg-pine2 px-2 py-2 text-sm text-cream"
      >
        {actors.map((item) => (
          <option key={item.id} value={item.id}>
            {item.person}
          </option>
        ))}
      </select>
      <span className="mt-2 block text-brasssoft">
        {kindLabel(actor.kind)} · {actor.org}
      </span>
    </label>
  );
}

export default function MarketLayout({ children }: { children: ReactNode }) {
  return (
    <DeskGate role="market">
      <Shell eyebrow="Investors, buyers & partners" items={items} note={<Note />}>
        {children}
      </Shell>
    </DeskGate>
  );
}

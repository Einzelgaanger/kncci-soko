"use client";

import type { ReactNode } from "react";
import { DeskGate, Shell } from "@/components/shell";
import { useSoko } from "@/lib/store";
import { verificationLabel } from "@/lib/format";

const items = [
  { href: "/business", label: "Introductions" },
  { href: "/business/profile", label: "Profile" },
  { href: "/business/catalogue", label: "Offerings" },
  { href: "/business/events", label: "Events" },
  { href: "/business/network", label: "Network" },
  { href: "/", label: "Marketplace" },
];

function Note() {
  const { sessionBusiness } = useSoko();
  return (
    <div className="text-sm">
      <p className="font-medium">{sessionBusiness.contact.name}</p>
      <p className="text-cream/70">{sessionBusiness.shortName}</p>
      <p className="mt-1 text-xs text-brasssoft">{verificationLabel(sessionBusiness.verified)}</p>
    </div>
  );
}

export default function BusinessLayout({ children }: { children: ReactNode }) {
  return (
    <DeskGate role="business">
      <Shell eyebrow="Member desk" items={items} note={<Note />}>
        {children}
      </Shell>
    </DeskGate>
  );
}

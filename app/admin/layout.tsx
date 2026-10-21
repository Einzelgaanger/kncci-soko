"use client";

import type { ReactNode } from "react";
import { DeskGate, Shell } from "@/components/shell";

const items = [
  { href: "/admin", label: "Data system" },
  { href: "/admin/members", label: "Members" },
  { href: "/admin/intelligence", label: "Demand & gaps" },
  { href: "/admin/events", label: "Events" },
  { href: "/admin/feedback", label: "Event research" },
  { href: "/", label: "Marketplace" },
];

export default function AdminLayout({ children }: { children: ReactNode }) {
  return (
    <DeskGate role="admin">
      <Shell
        eyebrow="KNCCI secretariat"
        items={items}
        note={
          <div className="text-sm">
            <p className="font-medium">Trade facilitation</p>
            <p className="text-cream/70">Aggregates and status. Member files stay access-controlled.</p>
          </div>
        }
      >
        {children}
      </Shell>
    </DeskGate>
  );
}

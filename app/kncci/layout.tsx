"use client";

import type { ReactNode } from "react";
import { Desk } from "@/components/chrome";

const items = [
  { href: "/kncci/home", label: "Today" },
  { href: "/kncci/members", label: "Members" },
  { href: "/kncci/counterparties", label: "Counterparties" },
  { href: "/kncci/introductions", label: "Introductions" },
  { href: "/kncci/events", label: "Events" },
  { href: "/kncci/hearing", label: "Hearing" },
  { href: "/kncci/reports", label: "Reports" },
  { href: "/kncci/verification", label: "Verification" },
  { href: "/kncci/governance", label: "Governance" },
];

export default function KncciLayout({ children }: { children: ReactNode }) {
  return <Desk allow={["kncci_national", "kncci_county"]} items={items}>{children}</Desk>;
}

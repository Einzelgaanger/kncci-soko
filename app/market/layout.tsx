"use client";

import type { ReactNode } from "react";
import { Desk } from "@/components/chrome";

const items = [
  { href: "/market/discover", label: "Discover" },
  { href: "/market/assistant", label: "Assistant" },
  { href: "/market/requirements", label: "Requirements" },
  { href: "/market/introductions", label: "Introductions" },
  { href: "/market/floor", label: "Floor" },
  { href: "/market/mentorship", label: "Mentorship" },
];

export default function MarketLayout({ children }: { children: ReactNode }) {
  return <Desk allow={["buyer", "investor", "partner"]} items={items}>{children}</Desk>;
}

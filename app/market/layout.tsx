"use client";

import type { ReactNode } from "react";
import { Desk } from "@/components/chrome";
import { useSoko } from "@/lib/store";

const items = [
  { href: "/market/discover", label: "Discover" },
  { href: "/market/assistant", label: "Assistant" },
  { href: "/market/requirements", label: "Requirements" },
  { href: "/market/introductions", label: "Introductions" },
  { href: "/market/floor", label: "Floor" },
  { href: "/market/mentorship", label: "Mentorship" },
];

export default function MarketLayout({ children }: { children: ReactNode }) {
  const { state, user } = useSoko();
  const party = state.counterparties.find((item) => item.id === user?.counterpartyId);
  const visible = party?.type === "investor"
    ? items.filter((item) => ["/market/discover", "/market/introductions", "/market/floor"].includes(item.href))
    : party?.type === "partner"
      ? items.filter((item) => ["/market/discover", "/market/mentorship", "/market/introductions", "/market/floor"].includes(item.href))
      : items.filter((item) => item.href !== "/market/mentorship");
  return <Desk allow={["buyer", "investor", "partner"]} items={visible}>{children}</Desk>;
}

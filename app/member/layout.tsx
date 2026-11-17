"use client";

import type { ReactNode } from "react";
import { Desk } from "@/components/chrome";

const items = [
  { href: "/member/home", label: "Today" },
  { href: "/member/profile", label: "Profile" },
  { href: "/member/preview", label: "Preview" },
  { href: "/member/offerings", label: "Offerings" },
  { href: "/member/demand", label: "Demand" },
  { href: "/member/peers", label: "Peers" },
  { href: "/member/events", label: "Events" },
  { href: "/member/introductions", label: "Introductions" },
  { href: "/member/voice", label: "Voice" },
];

export default function MemberLayout({ children }: { children: ReactNode }) {
  return <Desk allow={["member"]} items={items}>{children}</Desk>;
}

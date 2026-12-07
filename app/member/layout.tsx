"use client";

import type { ReactNode } from "react";
import { Desk } from "@/components/chrome";
import { useSoko } from "@/lib/store";

export default function MemberLayout({ children }: { children: ReactNode }) {
  const { state, user } = useSoko();
  const waiting = state.introRequests.filter((item) => item.memberIds.includes(user?.memberId ?? "") && item.status === "awaiting_member" && user?.memberId && !item.memberAccepted?.[user.memberId] && !item.memberDeclined?.[user.memberId]).length;
  const items = [
    { href: "/member/home", label: "Today" },
    { href: "/member/introductions", label: "Introductions", badge: waiting || undefined },
    { href: "/member/profile", label: "Profile" },
    { href: "/member/offerings", label: "Offerings" },
    { href: "/member/demand", label: "Demand" },
    { href: "/member/preview", label: "Preview" },
    { href: "/member/peers", label: "Peers" },
    { href: "/member/events", label: "Events" },
    { href: "/member/voice", label: "Voice" },
  ];
  const mobile = [items[0], items[1], items[2], items[8]];
  return <Desk allow={["member"]} items={items} mobile={mobile}>{children}</Desk>;
}

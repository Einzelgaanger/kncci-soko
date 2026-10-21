"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, type ReactNode } from "react";
import { useSoko } from "@/lib/store";
import type { Role } from "@/lib/types";
import { Button, Wordmark } from "./ui";

export function DeskGate({ role, children }: { role: Role; children: ReactNode }) {
  const { role: current, hydrated } = useSoko();
  const router = useRouter();

  useEffect(() => {
    if (hydrated && current !== role) router.replace("/enter");
  }, [hydrated, current, role, router]);

  if (!hydrated || current !== role) {
    return (
      <div className="flex min-h-screen items-center justify-center text-sm text-muted">
        Opening Soko…
      </div>
    );
  }

  return children;
}

export function Shell({
  eyebrow,
  items,
  note,
  children,
}: {
  eyebrow: string;
  items: { href: string; label: string }[];
  note?: ReactNode;
  children: ReactNode;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const { exit } = useSoko();

  function leave() {
    exit();
    router.push("/enter");
  }

  return (
    <div className="min-h-screen lg:grid lg:grid-cols-[260px_1fr]">
      <aside className="sticky top-0 hidden h-screen flex-col bg-pine text-cream lg:flex">
        <div className="border-b border-white/10 px-5 py-5">
          <Wordmark light />
          <p className="mt-3 text-[11px] uppercase tracking-[0.18em] text-brasssoft">{eyebrow}</p>
        </div>
        <nav className="flex flex-1 flex-col gap-1 px-3 py-4">
          {items.map((item) => {
            const active = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`rounded-2xl px-3 py-2 text-sm ${active ? "bg-white/10 text-cream" : "text-cream/75 hover:bg-white/5 hover:text-cream"}`}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>
        <div className="space-y-4 border-t border-white/10 px-4 py-4">
          {note}
          <Button tone="brass" className="w-full" onClick={leave}>
            Leave this desk
          </Button>
        </div>
      </aside>
      <div>
        <div className="sticky top-0 z-20 border-b border-line bg-cream/95 px-4 py-3 backdrop-blur lg:hidden">
          <div className="flex items-center justify-between gap-3">
            <Wordmark />
            <button className="text-sm text-canopy" onClick={leave}>
              Leave
            </button>
          </div>
          <div className="mt-3 flex gap-2 overflow-x-auto pb-1">
            {items.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className={`shrink-0 rounded-full px-3 py-1 text-sm ${pathname === item.href ? "bg-pine text-cream" : "bg-white text-ink"}`}
              >
                {item.label}
              </Link>
            ))}
          </div>
          {note ? <div className="mt-3 rounded-2xl bg-pine px-3 py-3 text-cream">{note}</div> : null}
        </div>
        <div className="mx-auto max-w-6xl px-4 py-6 sm:px-8 sm:py-8">{children}</div>
      </div>
    </div>
  );
}

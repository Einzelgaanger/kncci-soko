"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { ShopFrame } from "@/components/shop";
import { actors } from "@/lib/data";
import { kindLabel } from "@/lib/format";
import { useSoko } from "@/lib/store";
import type { Role } from "@/lib/types";

function hrefFor(role: Role) {
  if (role === "business") return "/business";
  if (role === "admin") return "/admin";
  return "/market";
}

export default function EnterPage() {
  const router = useRouter();
  const { enter, reset, role, hydrated } = useSoko();
  const [ready, setReady] = useState(false);

  useEffect(() => setReady(hydrated), [hydrated]);

  function open(next: Role, actorId?: string) {
    enter(next, actorId);
    router.push(hrefFor(next));
  }

  return (
    <ShopFrame>
      <main className="mx-auto max-w-5xl px-3 py-6 sm:px-4">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <h1 className="text-3xl font-semibold tracking-tight">Sign in</h1>
            <p className="mt-1 max-w-xl text-sm text-[#565959]">
              Profiles are open to read. Sign in as a buyer or investor to request an introduction, as a member to publish your profile, or as KNCCI to make the introduction.
            </p>
          </div>
          {ready && role ? (
            <button className="text-sm font-medium text-canopy hover:underline" onClick={() => router.push(hrefFor(role))}>
              Continue with the current account
            </button>
          ) : null}
        </div>

        <div className="mt-6 grid gap-3 md:grid-cols-2">
          <button onClick={() => open("business")} className="rounded-md border border-[#d5d9d9] bg-white p-5 text-left hover:shadow-md">
            <p className="text-xs font-medium uppercase tracking-wide text-[#565959]">Seller</p>
            <h2 className="mt-1 text-xl font-semibold">Amina Hassan</h2>
            <p className="text-sm text-[#565959]">Savanna Gold Apiaries · Machakos</p>
            <p className="mt-3 text-sm leading-relaxed">Publish the Savanna Gold profile and receive introductions.</p>
            <span className="mt-4 inline-block rounded-full bg-pine px-4 py-1.5 text-sm font-medium text-cream">Open the member profile</span>
          </button>
          <button onClick={() => open("admin")} className="rounded-md border border-[#d5d9d9] bg-white p-5 text-left hover:shadow-md">
            <p className="text-xs font-medium uppercase tracking-wide text-[#565959]">KNCCI</p>
            <h2 className="mt-1 text-xl font-semibold">Secretariat</h2>
            <p className="text-sm text-[#565959]">Trade facilitation desk</p>
            <p className="mt-3 text-sm leading-relaxed">Open the whole record: members, demand, introductions, events and research.</p>
            <span className="mt-4 inline-block rounded-full bg-[#131921] px-4 py-1.5 text-sm font-medium text-white">Enter KNCCI desk</span>
          </button>
        </div>

        <h2 className="mb-3 mt-8 text-lg font-semibold">Buyers, investors and partners</h2>
        <div className="grid gap-3 md:grid-cols-2">
          {actors.map((actor) => (
            <button
              key={actor.id}
              onClick={() => open("market", actor.id)}
              className="rounded-md border border-[#d5d9d9] bg-white p-5 text-left hover:shadow-md"
            >
              <p className="text-xs font-medium uppercase tracking-wide text-[#565959]">{kindLabel(actor.kind)}</p>
              <h3 className="mt-1 text-lg font-semibold">{actor.person}</h3>
              <p className="text-sm text-[#565959]">
                {actor.role}, {actor.org} · {actor.country}
              </p>
              <p className="mt-2 text-sm leading-relaxed">{actor.summary}</p>
            </button>
          ))}
        </div>

        <div className="mt-8 rounded-md border border-[#d5d9d9] bg-white p-5">
          <h2 className="text-lg font-semibold">A short walkthrough</h2>
          <ol className="mt-3 grid gap-3 text-sm leading-relaxed md:grid-cols-3">
            <li><span className="font-medium">1. Read a profile.</span> Search honey and open Savanna Gold.</li>
            <li><span className="font-medium">2. Match, then ask.</span> Sign in as Nordic Pantry, shortlist from the buyer desk, and ask KNCCI for an introduction.</li>
            <li><span className="font-medium">3. KNCCI connects you.</span> The secretariat introduces the two sides. They continue directly.</li>
          </ol>
          <button
            className="mt-4 rounded-full border border-[#888] px-4 py-1.5 text-sm hover:bg-[#f7f8f8]"
            onClick={() => reset()}
          >
            Reset demonstration data
          </button>
        </div>
      </main>
    </ShopFrame>
  );
}

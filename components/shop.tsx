"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState, type FormEvent, type ReactNode } from "react";
import { verificationLabel } from "@/lib/format";
import { useSoko } from "@/lib/store";
import type { Business } from "@/lib/types";
import { SECTORS } from "@/lib/types";

const DEPARTMENT_LABEL: Record<string, string> = {
  "Honey & Apiculture": "Honey",
  Horticulture: "Horticulture",
  "Coffee & Tea": "Coffee & tea",
  "Textiles & Apparel": "Textiles",
  Leather: "Leather",
  "Dairy & Livestock": "Dairy",
  Spices: "Spices",
  "Nuts & Oils": "Nuts & oils",
  Fisheries: "Fish",
  Logistics: "Logistics",
};

function SearchForm({ query, compact = false }: { query: string; compact?: boolean }) {
  const router = useRouter();
  const [text, setText] = useState(query);
  useEffect(() => setText(query), [query]);

  function submit(event: FormEvent) {
    event.preventDefault();
    const next = text.trim();
    router.push(next ? `/?q=${encodeURIComponent(next)}` : "/");
  }

  return (
    <form className={`flex min-w-0 ${compact ? "w-full" : "flex-1"}`} onSubmit={submit}>
      <label className="sr-only" htmlFor={compact ? "shop-search-mobile" : "shop-search"}>
        Search businesses
      </label>
      <input
        id={compact ? "shop-search-mobile" : "shop-search"}
        value={text}
        onChange={(event) => setText(event.target.value)}
        placeholder="Search businesses, honey, avocado, coffee…"
        className="h-10 min-w-0 flex-1 rounded-l-md border-0 bg-white px-3 text-sm text-ink outline-none"
      />
      <button className="h-10 rounded-r-md bg-cream px-4 text-sm font-medium text-pine hover:bg-white" type="submit">
        Search
      </button>
    </form>
  );
}

export function ShopHeader({ query = "", sector = "" }: { query?: string; sector?: string }) {
  const router = useRouter();
  const { role, actor, exit } = useSoko();

  return (
    <header className="sticky top-0 z-30">
      <div className="bg-pine text-cream">
        <div className="mx-auto flex max-w-[1440px] items-center gap-3 px-3 py-2.5 sm:px-4">
          <Link href="/" className="shrink-0 leading-none">
            <span className="block text-[10px] font-medium tracking-[0.18em] text-brasssoft">KNCCI</span>
            <span className="text-[1.35rem] font-semibold tracking-tight">Soko</span>
          </Link>
          <div className="hidden min-w-0 flex-1 sm:block">
            <SearchForm query={query} />
          </div>
          <nav className="ml-auto flex items-center gap-1 text-sm sm:gap-2">
            {role === "market" ? (
              <Link href="/market" className="rounded px-2 py-1 leading-tight hover:bg-white/10">
                <span className="block text-[11px] text-cream/70">Hello, {actor.person.split(" ")[0]}</span>
                <span className="font-medium">Your desk</span>
              </Link>
            ) : role === "business" ? (
              <Link href="/business" className="rounded px-2 py-1 font-medium hover:bg-white/10">
                Your profile
              </Link>
            ) : role === "admin" ? (
              <Link href="/admin" className="rounded px-2 py-1 font-medium hover:bg-white/10">
                KNCCI desk
              </Link>
            ) : (
              <Link href="/enter" className="rounded px-2 py-1 leading-tight hover:bg-white/10">
                <span className="block text-[11px] text-cream/70">Hello</span>
                <span className="font-medium">Sign in</span>
              </Link>
            )}
            {role ? (
              <button
                className="rounded px-2 py-1 text-cream/80 hover:bg-white/10 hover:text-cream"
                onClick={() => {
                  exit();
                  router.push("/");
                }}
              >
                Sign out
              </button>
            ) : null}
          </nav>
        </div>
        <div className="px-3 pb-2 sm:hidden">
          <SearchForm query={query} compact />
        </div>
      </div>
      <nav className="bg-pine2 text-sm text-cream" aria-label="Sectors">
        <div className="mx-auto flex max-w-[1440px] gap-1 overflow-x-auto px-2 py-1.5">
          <Link href="/" className={`shrink-0 rounded px-3 py-1 ${!sector && !query ? "bg-white/15 font-medium" : "hover:bg-white/10"}`}>
            All businesses
          </Link>
          {SECTORS.map((item) => (
            <Link
              key={item}
              href={`/?sector=${encodeURIComponent(item)}`}
              className={`shrink-0 rounded px-3 py-1 ${sector === item ? "bg-white/15 font-medium" : "hover:bg-white/10"}`}
            >
              {DEPARTMENT_LABEL[item] ?? item}
            </Link>
          ))}
        </div>
      </nav>
    </header>
  );
}

export function ShopFrame({ children, query = "", sector = "" }: { children: ReactNode; query?: string; sector?: string }) {
  return (
    <div className="min-h-screen bg-cream text-ink">
      <ShopHeader query={query} sector={sector} />
      {children}
      <footer className="mt-8 bg-pine text-sm text-cream/80">
        <div className="mx-auto grid max-w-[1440px] gap-6 px-4 py-8 sm:grid-cols-3">
          <div>
            <p className="font-medium text-cream">Soko</p>
            <p className="mt-1 max-w-sm leading-relaxed">
              KNCCI members publish a profile. Investors and international buyers read it here. KNCCI makes the introduction, and the conversation continues between the two parties.
            </p>
          </div>
          <div className="flex flex-col gap-1">
            <p className="font-medium text-cream">Marketplace</p>
            <Link href="/" className="hover:underline">All businesses</Link>
            <Link href="/introductions" className="hover:underline">Your introductions</Link>
            <Link href="/enter" className="hover:underline">Sign in</Link>
          </div>
          <div className="flex flex-col gap-1">
            <p className="font-medium text-cream">Desks</p>
            <Link href="/business" className="hover:underline">Member profile</Link>
            <Link href="/admin" className="hover:underline">KNCCI desk</Link>
          </div>
        </div>
      </footer>
    </div>
  );
}

export function BusinessProfileCard({ business }: { business: Business }) {
  const image = business.products[0]?.image;
  const offers = business.products.map((product) => product.name);

  return (
    <article className="flex h-full flex-col overflow-hidden rounded-lg border border-line bg-white">
      <Link href={`/seller/${business.id}`} className="block bg-[#f7f4ee]">
        {image ? (
          <img src={image} alt="" className="aspect-[16/10] w-full object-cover" />
        ) : (
          <div className="aspect-[16/10] w-full" />
        )}
      </Link>
      <div className="flex flex-1 flex-col p-4">
        <p className="text-xs font-medium uppercase tracking-wide text-brassink">{business.sector}</p>
        <Link href={`/seller/${business.id}`} className="mt-1 text-lg font-semibold leading-snug tracking-tight hover:text-canopy">
          {business.name}
        </Link>
        <p className="mt-1 text-sm text-muted">
          {business.town}, {business.county}
        </p>
        <p className="mt-2 line-clamp-3 text-sm leading-relaxed">{business.summary}</p>
        <p className="mt-3 text-sm text-ink">{offers.join(" · ")}</p>
        <div className="mt-auto flex items-center justify-between gap-3 pt-4">
          <p className={`text-xs font-medium ${business.verified === "verified" ? "text-canopy" : "text-muted"}`}>
            {verificationLabel(business.verified)}
          </p>
          <Link href={`/seller/${business.id}`} className="rounded-full bg-pine px-3 py-1.5 text-sm font-medium text-cream">
            View profile
          </Link>
        </div>
      </div>
    </article>
  );
}

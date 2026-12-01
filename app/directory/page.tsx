"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { ArrowDownIcon, SearchIcon } from "lucide-react";
import { countyOf } from "@/lib/hearing";
import { useSoko } from "@/lib/store";
import { PhotoHero, SiteFooter, SiteNav } from "@/components/site";
import { cn } from "@/lib/utils";

export default function DirectoryPage() {
  const { state } = useSoko();
  const [query, setQuery] = useState("");
  const [sector, setSector] = useState("");
  const sectors = [...new Set(state.members.filter((member) => member.published).map((member) => member.sector))].sort();
  const listed = useMemo(() => {
    const needle = query.trim().toLowerCase();
    return state.members.filter((member) => {
      if (!member.published || member.held) return false;
      if (sector && member.sector !== sector) return false;
      if (!needle) return true;
      const place = state.gazetteer.find((item) => item.id === member.placeId)?.name ?? "";
      return `${member.name} ${member.sector} ${place}`.toLowerCase().includes(needle);
    });
  }, [state.members, state.gazetteer, query, sector]);
  return (
    <>
      <a className="skip" href="#main">Skip to main content</a>
      <SiteNav />
      <main id="main" tabIndex={-1} className="outline-none">
        <PhotoHero
          short
          kicker="Directory"
          title={<>Published Kenyan businesses.</>}
          sub="Each file shows the product, the place, and the monthly volume. Private contact stays with the Kenya National Chamber of Commerce and Industry until an introduction is made."
        >
          <a className="btn-pill btn-pill--lime" href="#list">
            Search the list <ArrowDownIcon aria-hidden />
          </a>
        </PhotoHero>
        <section id="list" className="px-4 py-16 md:py-24">
          <div className="mx-auto max-w-6xl">
            <div className="flex flex-col items-center gap-6">
              <label className="w-full max-w-lg">
                <span className="mb-2 block text-center text-[13px] font-medium tracking-wide text-sage">Search</span>
                <span className="group flex h-11 items-center gap-2.5 rounded-full border border-gray-200 bg-white px-4 shadow-[0_1px_2px_rgba(14,31,26,0.05),0_8px_24px_-16px_rgba(14,31,26,0.25)] transition-[border-color,box-shadow] duration-200 hover:border-gray-300 focus-within:border-leaf focus-within:shadow-[0_0_0_4px_rgba(211,243,107,0.45)]">
                  <SearchIcon className="size-[18px] shrink-0 text-sage transition-colors group-focus-within:text-leaf" strokeWidth={2} aria-hidden />
                  <input
                    type="search"
                    value={query}
                    onChange={(event) => setQuery(event.target.value)}
                    placeholder="Name, sector, or place"
                    className="h-full min-w-0 flex-1 rounded-none! border-0! bg-transparent! p-0 text-[15px] shadow-none! outline-none focus-visible:outline-none"
                  />
                </span>
              </label>
              <div className="flex flex-wrap justify-center gap-2" role="group" aria-label="Sector">
                <button type="button" aria-pressed={!sector} className={cn("rounded-full px-4 py-1.5 text-sm capitalize transition", !sector ? "btn-pill px-4! py-1.5!" : "bg-white text-forest ring-1 ring-forest/15 hover:bg-mist")} onClick={() => setSector("")}>All</button>
                {sectors.map((item) => (
                  <button key={item} type="button" aria-pressed={sector === item} className={cn("rounded-full px-4 py-1.5 text-sm capitalize transition", sector === item ? "btn-pill px-4! py-1.5!" : "bg-white text-forest ring-1 ring-forest/15 hover:bg-mist")} onClick={() => setSector(item)}>
                    {item}
                  </button>
                ))}
              </div>
            </div>
            {/* A plain list: name and place, volume, and a link to the file, with a rule between rows. */}
            {listed.length ? (
              <ul className="mt-12 border-b border-gray-200">
                {listed.map((member) => {
                  const place = state.gazetteer.find((item) => item.id === member.placeId);
                  const county = state.gazetteer.find((item) => item.id === countyOf(member.placeId, state.gazetteer));
                  const offer = member.products.find((product) => product.monthlyVolume);
                  return (
                    <li key={member.id} className="group relative grid items-center gap-x-6 gap-y-1 border-t border-gray-200 py-5 sm:grid-cols-[1.4fr_0.8fr_auto]">
                      <div className="min-w-0">
                        <strong className="block text-base font-semibold text-forest">{member.name}</strong>
                        <span className="block text-sm text-sage">{place?.name}{county ? `, ${county.name}` : ""}</span>
                      </div>
                      <span className={cn("text-sm text-sage", !offer?.monthlyVolume && "capitalize")}>
                        {offer?.monthlyVolume ? `${offer.monthlyVolume.toLocaleString("en-GB")} ${offer.unit} / month` : member.sector}
                      </span>
                      <Link
                        href={`/business/${member.id}`}
                        className="mt-1 w-fit text-[15px] font-semibold text-forest underline-offset-4 after:absolute after:inset-0 after:content-[''] group-hover:text-leaf group-hover:underline sm:mt-0"
                      >
                        Open the file
                      </Link>
                    </li>
                  );
                })}
              </ul>
            ) : null}
            {listed.length === 0 ? <p className="mt-8 text-center text-sage" role="status">No published business matches that search.</p> : null}
          </div>
        </section>
      </main>
      <SiteFooter />
    </>
  );
}

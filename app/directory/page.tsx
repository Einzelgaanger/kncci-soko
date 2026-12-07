"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { ArrowDownIcon, SearchIcon } from "lucide-react";
import { Pager, ScaleLine } from "@/components/portal";
import { SeedRepo } from "@/lib/floor/seed-repo";
import { countyOf } from "@/lib/hearing";
import { monthlyKg } from "@/lib/read";
import { useSoko } from "@/lib/store";
import { PhotoHero, SiteFooter, SiteNav } from "@/components/site";
import { cn } from "@/lib/utils";

export default function DirectoryPage() {
  const { state } = useSoko();
  const [query, setQuery] = useState("");
  const [sector, setSector] = useState("");
  const [countyId, setCountyId] = useState("");
  const [certificate, setCertificate] = useState("");
  const [sort, setSort] = useState<"name" | "volume">("name");
  const [page, setPage] = useState(1);
  const pageSize = 50;
  const sectors = [...new Set(state.members.filter((member) => member.published).map((member) => member.sector))].sort();
  const repo = useMemo(() => new SeedRepo(state), [state]);
  const { listed, listedTotal } = useMemo(() => {
    const batch = repo.membersPage({
      published: true,
      q: query.trim() || undefined,
      county: countyId || undefined,
      sector: sector || undefined,
      sort: sort === "volume" ? "volume" : "name",
      page: 1,
      pageSize: 500,
    });
    let rows = batch.rows;
    if (certificate) {
      rows = rows.filter((member) => member.documents.some((document) => document.type === certificate && document.status === "verified"));
    }
    const total = rows.length;
    const start = (page - 1) * pageSize;
    return { listed: rows.slice(start, start + pageSize), listedTotal: total };
  }, [repo, query, countyId, sector, certificate, sort, page, pageSize]);
  const counties = state.gazetteer.filter((place) => place.level === "county" && state.members.some((member) => member.published && !member.held && countyOf(member.placeId, state.gazetteer) === place.id));
  const certificates = [...new Set(state.members.filter((member) => member.published).flatMap((member) => member.documents.filter((document) => document.status === "verified").map((document) => document.type)))].sort();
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
              <div className="flex flex-wrap justify-center gap-3">
                <label className="text-sm text-sage">County
                  <select className="ml-2 rounded-full border border-gray-200 bg-white px-3 py-1.5 text-forest" value={countyId} onChange={(event) => { setCountyId(event.target.value); setPage(1); }}>
                    <option value="">All</option>
                    {counties.map((place) => <option key={place.id} value={place.id}>{place.name}</option>)}
                  </select>
                </label>
                <label className="text-sm text-sage">Certificate
                  <select className="ml-2 rounded-full border border-gray-200 bg-white px-3 py-1.5 text-forest" value={certificate} onChange={(event) => { setCertificate(event.target.value); setPage(1); }}>
                    <option value="">Any</option>
                    {certificates.map((type) => <option key={type} value={type}>{type} verified</option>)}
                  </select>
                </label>
                <label className="text-sm text-sage">Sort
                  <select className="ml-2 rounded-full border border-gray-200 bg-white px-3 py-1.5 text-forest" value={sort} onChange={(event) => { setSort(event.target.value as "name" | "volume"); setPage(1); }}>
                    <option value="name">Name</option>
                    <option value="volume">Monthly volume</option>
                  </select>
                </label>
              </div>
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
            <ScaleLine
              showing={listed.length ? `${(page - 1) * pageSize + 1}–${(page - 1) * pageSize + listed.length}` : "0"}
              total={listedTotal}
              filters={[countyId && "county", certificate && "certificate", sector && "sector"].filter(Boolean).join(", ") || undefined}
            />
            {listed.length ? (
              <ul className="mt-6 border-b border-gray-200">
                {listed.map((member) => {
                  const place = state.gazetteer.find((item) => item.id === member.placeId);
                  const county = state.gazetteer.find((item) => item.id === countyOf(member.placeId, state.gazetteer));
                  const kg = monthlyKg(member);
                  return (
                    <li key={member.id} className="group relative grid items-center gap-x-6 gap-y-1 border-t border-gray-200 py-5 sm:grid-cols-[1.4fr_0.8fr_auto]">
                      <div className="min-w-0">
                        <strong className="block text-base font-semibold text-forest">{member.name}</strong>
                        <span className="block text-sm text-sage"><span className="capitalize">{member.sector}</span> · {place?.name}{county && county.name !== place?.name ? `, ${county.name}` : ""}</span>
                        <span className="mt-1 flex flex-wrap gap-1">{member.documents.filter((document) => document.status === "verified").map((document) => <span key={document.type} className="rounded-full bg-[#e7f6d4] px-2 py-0.5 text-xs text-forest">{document.type}</span>)}</span>
                      </div>
                      <span className={cn("text-sm text-sage", !kg && "capitalize")}>
                        {kg ? `${kg.toLocaleString("en-GB")} kg / month` : member.sector}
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
            <Pager page={page} pageSize={pageSize} total={listedTotal} onPage={setPage} />
            {listed.length === 0 ? <p className="mt-8 text-center text-sage" role="status">No published business matches that search. <button type="button" className="underline" onClick={() => { setQuery(""); setSector(""); setCountyId(""); setCertificate(""); setPage(1); }}>Clear filters</button></p> : null}
          </div>
        </section>
      </main>
      <SiteFooter />
    </>
  );
}

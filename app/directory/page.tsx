"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { countyOf } from "@/lib/hearing";
import { useSoko } from "@/lib/store";
import { PhotoHero, SiteFooter, SiteNav } from "@/components/site";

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
    <div className="mkt">
      <SiteNav />
      <PhotoHero
        short
        kicker="Directory"
        title={<>Published Kenyan businesses.</>}
        sub="Each file shows the product, the place, and the monthly volume. Private contact stays with the Kenya National Chamber of Commerce and Industry until an introduction is made."
      >
        <a className="btn btn-lime" href="#list">
          Search the list <span className="node" aria-hidden>↓</span>
        </a>
      </PhotoHero>
      <section id="list" className="mk-directory">
        <div className="mk-wrap">
          <div className="mk-toolbar">
            <label>
              Search
              <input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Name, sector, or place" />
            </label>
            <div className="mk-filters" role="group" aria-label="Sector">
              <button type="button" className={!sector ? "is-on" : ""} onClick={() => setSector("")}>All</button>
              {sectors.map((item) => (
                <button key={item} type="button" className={sector === item ? "is-on" : ""} onClick={() => setSector(item)}>
                  {item}
                </button>
              ))}
            </div>
          </div>
          <ul className="mk-rows">
            {listed.map((member) => {
              const place = state.gazetteer.find((item) => item.id === member.placeId);
              const county = state.gazetteer.find((item) => item.id === countyOf(member.placeId, state.gazetteer));
              const offer = member.products.find((product) => product.monthlyVolume);
              return (
                <li key={member.id}>
                  <div>
                    <strong>{member.name}</strong>
                    <span>{place?.name}{county ? `, ${county.name}` : ""}</span>
                  </div>
                  <span className="mk-fact">{offer?.monthlyVolume ? `${offer.monthlyVolume.toLocaleString("en-GB")} ${offer.unit} / month` : member.sector}</span>
                  <Link href={`/business/${member.id}`}>Open the file</Link>
                </li>
              );
            })}
          </ul>
          {listed.length === 0 ? <p className="mk-none">No published business matches that search.</p> : null}
        </div>
      </section>
      <SiteFooter />
    </div>
  );
}

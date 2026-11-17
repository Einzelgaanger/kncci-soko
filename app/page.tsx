"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Suspense, useMemo } from "react";
import { countyOf } from "@/lib/hearing";
import { useSoko } from "@/lib/store";
import { FloorScene, MarketStill, SokoMark } from "@/components/mark";

function Marketplace() {
  const params = useSearchParams();
  const tab = params.get("tab") ?? "businesses";
  const sector = params.get("sector") ?? "";
  const { state } = useSoko();
  const sectors = [...new Set(state.members.filter((member) => member.published).map((member) => member.sector))].sort();
  const listed = useMemo(
    () => state.members.filter((member) => member.published && !member.held && (!sector || member.sector === sector)),
    [state.members, sector],
  );
  const published = state.members.filter((member) => member.published && !member.held).length;
  return (
    <div className="mkt">
      <a className="skip" href="#directory">Skip to the directory</a>
      <header className="mkt-nav">
        <div className="mkt-nav-inner">
          <Link href="/" className="mkt-brand-link">
            <SokoMark />
            <span>Soko</span>
          </Link>
          <Link href="/signin" className="btn btn-dark">
            Sign in <span className="node" aria-hidden>→</span>
          </Link>
        </div>
      </header>
      <section className="mkt-hero">
        <FloorScene />
        <div className="hero-shade" />
        <div className="stall" aria-hidden>
          <MarketStill />
        </div>
        <div className="mkt-hero-copy">
          <p className="mkt-kicker">KNCCI · Soko</p>
          <span className="mkt-rule" />
          <h1>The floor, open for an introduction.</h1>
          <p className="sub">Published Kenyan businesses. One request to the chamber. The conversation continues after you are introduced.</p>
          <a className="btn btn-lime" href="#directory">
            See the directory <span className="node" aria-hidden>↓</span>
          </a>
        </div>
      </section>
      <div className="mk-slash" />
      <section className="mkt-section">
        <h2>Three desks. One record.</h2>
        <p className="lead">A member publishes. A buyer asks. KNCCI makes the introduction and keeps what was said.</p>
        <div className="flow">
          <article>
            <div className="flow-n">1</div>
            <h3>Publish</h3>
            <p>Licences, volume, and place. The public file has no private contact.</p>
          </article>
          <article>
            <div className="flow-n">2</div>
            <h3>Ask</h3>
            <p>A buyer names the product, the volume, and the certificates. The shortlist explains itself.</p>
          </article>
          <article>
            <div className="flow-n">3</div>
            <h3>Introduce</h3>
            <p>The chamber opens the names. The deal continues off the floor.</p>
          </article>
        </div>
      </section>
      <section id="directory" className="mkt-section">
        <h2>Published businesses</h2>
        <p className="lead">{published} profiles are on the public record. Contact stays with the chamber until an introduction is made.</p>
        <nav className="tabbar" aria-label="Directory">
        {[
          ["businesses", "Businesses"],
          ["sectors", "Sectors"],
          ["map", "Map"],
          ["events", "Events"],
        ].map(([id, label]) => (
          <Link key={id} href={id === "businesses" ? (sector ? `/?sector=${sector}` : "/") : `/?tab=${id}`} className={tab === id ? "tab is-on" : "tab"}>
            {label}
          </Link>
        ))}
      </nav>

        {tab === "businesses" ? (
          <div className="mt-6">
            <div className="flex flex-wrap gap-2">
              <Link href="/" className={!sector ? "chip chip-lake" : "chip chip-ink"}>All</Link>
              {sectors.map((item) => (
                <Link key={item} href={`/?sector=${item}`} className={sector === item ? "chip chip-lake" : "chip chip-ink"}>
                  {item}
                </Link>
              ))}
            </div>
            <table className="gov-table">
              <caption>{listed.length} published {sector || "businesses"}</caption>
              <thead>
                <tr>
                  <th scope="col">Business</th>
                  <th scope="col">Sector</th>
                  <th scope="col">Place</th>
                  <th scope="col">Monthly volume</th>
                </tr>
              </thead>
              <tbody>
                {listed.map((member) => {
                  const place = state.gazetteer.find((item) => item.id === member.placeId);
                  const county = state.gazetteer.find((item) => item.id === countyOf(member.placeId, state.gazetteer));
                  const offer = member.products.find((product) => product.monthlyVolume);
                  return (
                    <tr key={member.id}>
                      <th scope="row"><Link href={`/business/${member.id}`}>{member.name}</Link></th>
                      <td className="capitalize">{member.sector}</td>
                      <td>{place?.name}{county ? `, ${county.name}` : ""}</td>
                      <td>{offer?.monthlyVolume ? `${offer.monthlyVolume.toLocaleString("en-GB")} ${offer.unit}` : "On the profile"}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        ) : null}

        {tab === "sectors" ? (
          <ul className="directory">
            {sectors.map((item) => {
              const count = state.members.filter((member) => member.published && member.sector === item).length;
              return (
                <li key={item}>
                  <Link className="directory-row" href={`/?sector=${item}`}>
                    <span className="biz-name capitalize">{item}</span>
                    <span className="text-sm text-muted">{count} published</span>
                  </Link>
                </li>
              );
            })}
          </ul>
        ) : null}

        {tab === "map" ? (
          <ul className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {state.gazetteer.filter((place) => place.level === "county").map((place) => {
              const count = state.members.filter((member) => member.published && countyOf(member.placeId, state.gazetteer) === place.id).length;
              return (
                <li key={place.id} className="county-tile" style={{ borderLeftColor: count ? "#2F6B4F" : "#D5DBD2" }}>
                  <span className="font-display text-2xl">{place.name}</span>
                  <span><span className="figure text-[2rem]">{count}</span> <span className="text-sm text-muted">published</span></span>
                </li>
              );
            })}
          </ul>
        ) : null}

        {tab === "events" ? (
          <ul className="directory">
            {state.events.filter((event) => event.public || event.status === "past").map((event) => (
              <li key={event.id} className="directory-row">
                <span className="directory-main">
                  <span className="biz-name">{event.name}</span>
                  <span className="mt-0.5 block text-sm text-muted">{event.venue}</span>
                </span>
                <span className="shrink-0 text-sm">{event.dates}</span>
              </li>
            ))}
          </ul>
        ) : null}
      </section>
      <section className="cta-band">
        <div className="cta-band-inner">
          <h2>Ask the chamber for an introduction.</h2>
          <Link href="/signin" className="btn btn-dark">
            Sign in <span className="node" aria-hidden>→</span>
          </Link>
        </div>
      </section>
      <footer className="mkt-footer">
        <div className="mkt-footer-inner">
          <div>
            <SokoMark />
            <h2>Soko</h2>
          </div>
          <p>Kenya National Chamber of Commerce and Industry. Demonstration data.</p>
        </div>
      </footer>
    </div>
  );
}

export default function HomePage() {
  return (
    <Suspense fallback={<p className="p-8 text-sm">Opening the marketplace…</p>}>
      <Marketplace />
    </Suspense>
  );
}

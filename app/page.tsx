"use client";

import Link from "next/link";
import { PhotoHero, SiteFooter, SiteNav } from "@/components/site";

export default function HomePage() {
  return (
    <div className="mkt">
      <a className="skip" href="#steps">Skip to how it works</a>
      <SiteNav />
      <PhotoHero
        kicker="KNCCI · Soko"
        title={<>Meet a Kenyan<br />business.</>}
        sub="Soko is the Chamber’s public floor. A member publishes the business. A buyer or investor searches it. The Kenya National Chamber of Commerce and Industry makes the introduction, and the deal continues in the parties’ own channels."
      >
        <Link href="/directory" className="btn btn-lime">
          See the directory <span className="node" aria-hidden>→</span>
        </Link>
        <a href="#steps" className="btn btn-ghost-light">
          How it works <span className="node" aria-hidden>↓</span>
        </a>
      </PhotoHero>

      <section className="mk-problem">
        <p className="mk-problem__big" aria-hidden>20</p>
        <div className="mk-wrap mk-problem__grid">
          <div>
            <p className="mk-label">Why this floor exists</p>
            <h2>The fair ends. The introduction should not.</h2>
          </div>
          <aside>
            <p>At a trade fair a buyer meets a stand, takes a card, and the thread is gone by the following week. Soko keeps the published record: what the business sells, the monthly volume, the county, and which certificates are verified, in progress, or not yet started.</p>
            <p>The private name, phone, and email stay with the Kenya National Chamber of Commerce and Industry until the Chamber has introduced both sides. This site does not take an order and it does not carry the negotiation.</p>
          </aside>
        </div>
      </section>

      <section className="mk-facts">
        <div className="mk-wrap">
          <p className="mk-label">The institution behind the floor</p>
          <h2>The Kenya National Chamber of Commerce and Industry.</h2>
          <p className="lead">KNCCI is a membership trade-support institution. It is registered as a not-for-profit private company limited by guarantee. Its members run micro, small, medium, and large enterprises. Its public mission is to facilitate and promote a sustainable business environment for economic growth and prosperity. Its vision is a vibrant and prosperous business community.</p>
          <ul className="mk-factgrid">
            <li><strong>National office and 47 county chapters.</strong> The national office is on the 2nd floor of Telkom Plaza–Orange House, Ralph Bunche Road, Nairobi. Every county has a chapter a business can join.</li>
            <li><strong>Trade missions and buyer meetings.</strong> The Chamber leads delegations and arranges business-to-business meetings with buyers, in Kenya and abroad, rather than leaving a member with a stack of cards.</li>
            <li><strong>Export documents and market information.</strong> Members can get support on export documentation, and the Chamber collects trade and investment information from missions, fairs, and county work.</li>
            <li><strong>What Soko adds.</strong> A published directory, a request for an introduction that the Chamber controls, and a hearing of what members said, counted by industry, place, and market.</li>
          </ul>
        </div>
      </section>

      <section id="steps" className="mk-flow">
        <div className="mk-wrap">
          <p className="mk-brand">How an introduction is made</p>
          <h2>Four steps, one record.</h2>
          <p className="lead">The same file is what a member publishes, what a buyer searches, and what a KNCCI officer uses when deciding whether to introduce the two sides.</p>
          <div className="mk-rail">
            <article>
              <div className="mk-disc">01</div>
              <h3>Publish</h3>
              <p>A member puts the business on the public record: the product, the monthly volume, the place, and the status of each licence.</p>
            </article>
            <article>
              <div className="mk-disc">02</div>
              <h3>Search</h3>
              <p>A buyer, investor, or partner searches by product, volume, and certificate. The public page still has no phone number.</p>
            </article>
            <article>
              <div className="mk-disc">03</div>
              <h3>Introduce</h3>
              <p>The Chamber reviews the request. The member accepts. Both sides then receive each other’s contacts.</p>
            </article>
            <article>
              <div className="mk-disc">04</div>
              <h3>Hear</h3>
              <p>Voice notes are cut by industry, place, and market, so a roads problem in one county is not mixed with a certificate problem in one trade.</p>
            </article>
          </div>
        </div>
      </section>

      <section id="who" className="mk-who">
        <div className="mk-wrap">
          <p className="mk-label">Who uses Soko</p>
          <h2>Members, buyers, and the Chamber’s own officers.</h2>
          <p className="lead">KNCCI is a membership trade-support institution, with a national office in Nairobi and a county chapter in each of Kenya’s 47 counties. Soko is the shared record those three sides use.</p>
        </div>
      </section>

      <section className="mk-ribbon">
        <div className="mk-ribbon__copy">
          <span className="mk-ribbon__index">01 — Members</span>
          <h2>A member publishes the business the buyer will actually read.</h2>
          <p>Honey, dairy, horticulture, fish, coffee, and the rest of the county economy. The public file shows monthly volume and whether a certificate is verified, submitted, in progress, or not started. It does not show a private phone number.</p>
          <Link href="/about#members" className="mk-textlink">What a member publishes <span className="node" aria-hidden>→</span></Link>
        </div>
        <div className="mk-ribbon__media">
          <img src="/images/ribbon-member.jpg" alt="Jars of honey packed on a wooden table in morning light" />
        </div>
      </section>
      <section className="mk-ribbon is-flip">
        <div className="mk-ribbon__copy">
          <span className="mk-ribbon__index">02 — Buyers</span>
          <h2>A buyer searches, then asks for an introduction.</h2>
          <p>An international buyer, an investor, or a partner names the product, the volume, and the certificates they need. Soko explains the shortlist. The Kenya National Chamber of Commerce and Industry is the only party that opens the names.</p>
          <Link href="/directory" className="mk-textlink">Browse published businesses <span className="node" aria-hidden>→</span></Link>
        </div>
        <div className="mk-ribbon__media">
          <img src="/images/ribbon-buyer.jpg" alt="A trade-fair table of honey, fruit, and produce" />
        </div>
      </section>
      <section className="mk-ribbon">
        <div className="mk-ribbon__copy">
          <span className="mk-ribbon__index">03 — Chamber</span>
          <h2>Officers see the introductions and what members said.</h2>
          <p>The national secretariat and the county chapters hold supply, demand, and the hearing. A complaint about roads in one county can be read across industries. A certificate problem stays with the trade that raised it.</p>
          <Link href="/about#chamber" className="mk-textlink">What the Chamber hears <span className="node" aria-hidden>→</span></Link>
        </div>
        <div className="mk-ribbon__media">
          <img src="/images/ribbon-chamber.jpg" alt="A meeting table with notebooks and a map" />
        </div>
      </section>

      <section className="mk-close">
        <div className="mk-wrap mk-close-inner">
          <div>
            <h2>Request an introduction.</h2>
            <p>Sign in to a member desk, a buyer desk, or the KNCCI desk. Or start with the published businesses and come back when you are ready to be introduced.</p>
          </div>
          <div className="jump">
            <Link href="/signin" className="btn btn-dark">
              Sign in <span className="node" aria-hidden>→</span>
            </Link>
            <Link href="/directory" className="btn btn-ghost-dark">
              Directory <span className="node" aria-hidden>→</span>
            </Link>
          </div>
        </div>
      </section>
      <SiteFooter />
    </div>
  );
}

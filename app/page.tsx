"use client";

import Link from "next/link";
import { ArrowDownIcon, ArrowRightIcon } from "lucide-react";
import { FloorPulse } from "@/components/floor-pulse";
import { HowSteps } from "@/components/how-steps";
import { Glow, PhotoHero, SectionTitle, SiteFooter, SiteNav } from "@/components/site";
import { ButtonWithIcon } from "@/components/ui/button-with-icon";

const FACTS = [
  ["National office and 47 county chapters.", "The national office is on the 2nd floor of Telkom Plaza–Orange House, Ralph Bunche Road, Nairobi. Every county has a chapter a business can join."],
  ["Trade missions and buyer meetings.", "The Chamber leads delegations and arranges business-to-business meetings with buyers, in Kenya and abroad, rather than leaving a member with a stack of cards."],
  ["Export documents and market information.", "Members can get support on export documentation, and the Chamber collects trade and investment information from missions, fairs, and county work."],
  ["What Soko adds.", "A published directory, a request for an introduction that the Chamber controls, and a hearing of what members said, counted by industry, place, and market."],
];

const RIBBONS = [
  {
    index: "01 — Members",
    title: "A member publishes the business the buyer will actually read.",
    body: "Honey, dairy, horticulture, fish, coffee, and the rest of the county economy. The public file shows monthly volume and whether a certificate is verified, submitted, in progress, or not started. It does not show a private phone number.",
    href: "/about#members",
    link: "What a member publishes",
    image: "/images/ribbon-member.jpg",
    alt: "Jars of honey packed on a wooden table in morning light",
  },
  {
    index: "02 — Buyers",
    title: "A buyer searches, then asks for an introduction.",
    body: "An international buyer, an investor, or a partner names the product, the volume, and the certificates they need. Soko explains the shortlist. The Kenya National Chamber of Commerce and Industry is the only party that opens the names.",
    href: "/directory",
    link: "Browse published businesses",
    image: "/images/ribbon-buyer.jpg",
    alt: "A trade-fair table of honey, fruit, and produce",
  },
  {
    index: "03 — Chamber",
    title: "Officers see the introductions and what members said.",
    body: "The national secretariat and the county chapters hold supply, demand, and the hearing. A complaint about roads in one county can be read across industries. A certificate problem stays with the trade that raised it.",
    href: "/about#chamber",
    link: "What the Chamber hears",
    image: "/images/ribbon-chamber.jpg",
    alt: "A meeting table with notebooks and a map",
  },
];

export default function HomePage() {
  return (
    <>
      <a className="skip" href="#main">Skip to main content</a>
      <SiteNav />
      <main id="main" tabIndex={-1} className="outline-none">
        <PhotoHero
          kicker="KNCCI · Soko"
          title={<>Meet a Kenyan<br /><span className="gradient-lime">business.</span></>}
          sub="Soko is the Chamber’s public floor. A member publishes the business. A buyer or investor searches it. The Kenya National Chamber of Commerce and Industry makes the introduction, and the deal continues in the parties’ own channels."
        >
          <ButtonWithIcon href="/directory">See the directory</ButtonWithIcon>
          <a href="#steps" className="btn-pill btn-pill--ghost-light">
            How it works <ArrowDownIcon aria-hidden />
          </a>
        </PhotoHero>
        <FloorPulse />

        {/* Why this floor exists — the template's "What we do" two-column block */}
        <section className="relative isolate overflow-hidden px-4 py-24 md:py-32">
          <Glow />
          <p aria-hidden className="pointer-events-none absolute right-[4%] bottom-[-0.18em] m-0 text-[clamp(96px,18vw,220px)] leading-[0.8] font-bold tracking-tighter text-forest/5 select-none">20</p>
          <div className="mx-auto grid max-w-6xl items-end gap-12 md:grid-cols-[1.15fr_0.85fr] md:gap-20">
            <div>
              <p className="eyebrow">Why this floor exists</p>
              <span className="eyebrow-rule mt-3" aria-hidden />
              <h2 className="gradient-ink mt-6 max-w-[18ch] text-4xl font-semibold md:text-5xl/[1.08]">The fair ends. The introduction should not.</h2>
            </div>
            <div className="space-y-4 text-slate-700 md:text-base">
              <p>At a trade fair a buyer meets a stand, takes a card, and the thread is gone by the following week. Soko keeps the published record: what the business sells, the monthly volume, the county, and which certificates are verified, in progress, or not yet started.</p>
              <p>The private name, phone, and email stay with the Kenya National Chamber of Commerce and Industry until the Chamber has introduced both sides. This site does not take an order and it does not carry the negotiation.</p>
            </div>
          </div>
        </section>

        {/* The institution — section title and a grid of template cards */}
        <section className="px-4 py-20 md:py-28">
          <SectionTitle
            label="The institution behind the floor"
            title="The Kenya National Chamber of Commerce and Industry."
            lead="KNCCI is a membership trade-support institution. It is registered as a not-for-profit private company limited by guarantee. Its members run micro, small, medium, and large enterprises. Its public mission is to facilitate and promote a sustainable business environment for economic growth and prosperity. Its vision is a vibrant and prosperous business community."
          />
          <ul className="mx-auto mt-14 grid max-w-5xl gap-6 md:grid-cols-2">
            {FACTS.map(([title, body]) => (
              <li key={title} className="card card-lift">
                <span className="eyebrow-rule w-10!" aria-hidden />
                <strong className="mt-4 block text-base font-semibold text-forest">{title}</strong>
                <p className="mt-1.5 text-sage">{body}</p>
              </li>
            ))}
          </ul>
        </section>

        {/* How an introduction is made — the four steps as a stepper */}
        <section id="steps" className="on-dark relative isolate overflow-hidden bg-forest px-4 py-20 md:py-28">
          {/* The original forest band: a soft lime glow in the top-right corner. */}
          <div aria-hidden className="pointer-events-none absolute -top-[30%] -right-[10%] -z-10 h-[80%] w-[46%] bg-[radial-gradient(ellipse_at_center,rgba(211,243,107,0.16),transparent_60%)]" />
          <SectionTitle
            tone="dark"
            label="How an introduction is made"
            title="Four steps, one record."
            lead="The same file is what a member publishes, what a buyer searches, and what a KNCCI officer uses when deciding whether to introduce the two sides."
          />
          <HowSteps />
        </section>

        {/* Who uses Soko — section title, then the original photo ribbons */}
        <section id="who" className="px-4 pt-20 pb-6 md:pt-28">
          <SectionTitle
            label="Who uses Soko"
            title="Members, buyers, and the Chamber’s own officers."
            lead="KNCCI is a membership trade-support institution, with a national office in Nairobi and a county chapter in each of Kenya’s 47 counties. Soko is the shared record those three sides use."
          />
        </section>
        <div className="mx-auto max-w-6xl space-y-6 px-4 md:space-y-10">
          {RIBBONS.map((ribbon, index) => {
            const flip = index % 2 === 1;
            return (
              <section key={ribbon.index} className="ribbon grid items-center gap-8 py-6 md:grid-cols-[1.05fr_0.95fr] md:gap-16">
                <div className={flip ? "md:order-2" : undefined}>
                  <p className="eyebrow">{ribbon.index}</p>
                  <span className="eyebrow-rule mt-3" aria-hidden />
                  <h2 className="mt-5 max-w-[18ch] text-3xl font-semibold md:text-4xl/tight">{ribbon.title}</h2>
                  <p className="mt-4 max-w-[46ch] text-sage md:text-base">{ribbon.body}</p>
                  <Link href={ribbon.href} className="text-link mt-6">
                    {ribbon.link} <ArrowRightIcon aria-hidden />
                  </Link>
                </div>
                <div className={`plate ${flip ? "plate--flip md:order-1" : ""} mr-7 mb-7 h-70 md:h-100`}>
                  <img src={ribbon.image} alt={ribbon.alt} />
                </div>
              </section>
            );
          })}
        </div>

        {/* Request an introduction — the template's closing call to action */}
        <section className="px-4 pt-24 md:pt-32">
          <div className="relative isolate mx-auto flex max-w-5xl flex-col items-center overflow-hidden rounded-3xl bg-mist px-6 py-16 text-center ring-1 ring-forest/5 md:py-20">
            <Glow />
            <h2 className="gradient-ink text-4xl font-semibold md:text-5xl">Request an introduction.</h2>
            <p className="mt-4 max-w-xl text-sage md:text-base">Sign in to a member desk, a buyer desk, or the KNCCI desk. Or start with the published businesses and come back when you are ready to be introduced.</p>
            <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
              <ButtonWithIcon href="/signin" tone="dark">Sign in</ButtonWithIcon>
              <Link href="/directory" className="btn-pill btn-pill--ghost">
                Directory <ArrowRightIcon aria-hidden />
              </Link>
            </div>
          </div>
        </section>
      </main>
      <SiteFooter />
    </>
  );
}

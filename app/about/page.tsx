import Link from "next/link";
import { ArrowDownIcon, ArrowRightIcon } from "lucide-react";
import { Glow, PhotoHero, SectionTitle, SiteFooter, SiteNav } from "@/components/site";
import { ButtonWithIcon } from "@/components/ui/button-with-icon";

const FACTS = [
  ["What the Chamber already does.", "It leads trade missions and exhibitions, arranges business-to-business meetings, supports export documentation, and shares trade and investment information gathered from fairs, delegations, and county work."],
  ["Where the national office sits.", "2nd Floor, Telkom Plaza–Orange House, Ralph Bunche Road, Nairobi. P.O. Box 47024-00100. Telephone +254 20 392 7000. General enquiries info@kenyachamber.or.ke. Membership membership@kenyachamber.or.ke."],
  ["What Soko is for.", "A buyer should be able to find a published Kenyan business after the fair is over. The Chamber should be the party that introduces the two sides. Officers should be able to hear a pattern in what members say, not only one complaint at a time."],
  ["What Soko does not do.", "It does not take payment, hold a cart, or carry the negotiation. After the introduction, the two sides continue directly."],
];

export default function AboutPage() {
  return (
    <>
      <a className="skip" href="#main">Skip to main content</a>
      <SiteNav />
      <main id="main" tabIndex={-1} className="outline-none">
        <PhotoHero
          short
          kicker="About Soko"
          title={<>The Chamber’s public floor for Kenyan business.</>}
          sub="Soko is where the Kenya National Chamber of Commerce and Industry publishes a member, introduces a buyer, and hears what members say across counties."
        >
          <a className="btn-pill btn-pill--lime" href="#institution">The Chamber <ArrowDownIcon aria-hidden /></a>
          <a className="btn-pill btn-pill--ghost-light" href="#members">The three desks <ArrowDownIcon aria-hidden /></a>
        </PhotoHero>

        <section id="institution" className="px-4 py-20 md:py-28">
          <SectionTitle
            label="Kenya National Chamber of Commerce and Industry"
            title="A membership body for trade, with a chapter in every county."
            lead="KNCCI works to protect the commercial and industrial interests of Kenyan business, and to advocate for a trading and investment environment in which an enterprise can expand. Membership runs from micro and small enterprises to medium and large firms. Before 2010 the Chamber worked from Nairobi and a set of regional offices. After the Constitution it established a national office and a county chapter in all 47 counties."
          />
          <ul className="mx-auto mt-14 grid max-w-5xl gap-6 md:grid-cols-2">
            {FACTS.map(([title, body]) => (
              <li key={title} className="card card-lift">
                <span className="eyebrow-rule w-10" aria-hidden />
                <strong className="mt-4 block text-base font-semibold text-forest">{title}</strong>
                <p className="mt-1.5 text-sage">{body}</p>
              </li>
            ))}
          </ul>
        </section>

        <div className="mx-auto max-w-6xl space-y-6 px-4 md:space-y-12">
          <section id="members" className="relative isolate grid items-center gap-10 overflow-hidden rounded-3xl bg-mist p-6 ring-1 ring-forest/5 md:grid-cols-2 md:p-12">
            <Glow className="opacity-60" />
            <div>
              <p className="eyebrow">01 — Members</p>
              <span className="eyebrow-rule mt-3" aria-hidden />
              <h2 className="mt-5 max-w-[16ch] text-3xl font-semibold md:text-4xl/tight">Publish the business a buyer can read.</h2>
              <ul className="dot-list mt-5 text-slate-700">
                <li>The public file carries the product, the monthly volume, the county, and the status of each licence.</li>
                <li>A certificate can be verified, submitted, in progress, or not started. The buyer sees that status. The scan stays with the member.</li>
                <li>A voice note, in Swahili or English, is cut into sections so the Chamber can group bee farmers, or everyone in one county who named the road.</li>
              </ul>
              <ButtonWithIcon href="/signin" tone="dark" className="mt-7">Sign in as a member</ButtonWithIcon>
            </div>
            <div className="plate mr-7 mb-7 h-80 md:h-105">
              <img src="/images/ribbon-member.jpg" alt="Honey jars on a packing table" />
            </div>
          </section>

          <section id="buyers" className="grid items-center gap-10 p-6 md:grid-cols-2 md:p-12">
            <div className="plate plate--flip mr-7 mb-7 h-80 md:order-1 md:h-105">
              <img src="/images/ribbon-buyer.jpg" alt="A trade-fair table of produce" />
            </div>
            <div className="md:order-2">
              <p className="eyebrow">02 — Buyers, investors, and partners</p>
              <span className="eyebrow-rule mt-3" aria-hidden />
              <h2 className="mt-5 max-w-[16ch] text-3xl font-semibold md:text-4xl/tight">Search the floor, then ask to be introduced.</h2>
              <ul className="dot-list mt-5 text-slate-700">
                <li>Search by product, volume, and the certificates the shipment needs.</li>
                <li>The shortlist says why a business ranks where it does, including a business that is not yet ready for a buyer.</li>
                <li>The request goes to the Kenya National Chamber of Commerce and Industry. The commercial conversation starts only after that introduction.</li>
              </ul>
              <Link href="/directory" className="btn-pill mt-7">Browse published businesses <ArrowRightIcon aria-hidden /></Link>
            </div>
          </section>

          <section id="chamber" className="relative isolate grid items-center gap-10 overflow-hidden rounded-3xl bg-mist p-6 ring-1 ring-forest/5 md:grid-cols-2 md:p-12">
            <Glow className="opacity-60" />
            <div>
              <p className="eyebrow">03 — KNCCI officers</p>
              <span className="eyebrow-rule mt-3" aria-hidden />
              <h2 className="mt-5 max-w-[16ch] text-3xl font-semibold md:text-4xl/tight">Hold the introduction, and hear the pattern.</h2>
              <ul className="dot-list mt-5 text-slate-700">
                <li>The national secretariat sees every introduction, from the request through to the moment both sides have each other’s contacts.</li>
                <li>A county officer sees their own county in full, and other counties as counts rather than as named speakers.</li>
                <li>Roads named across several trades in one county are a place problem. A certificate named only by honey farmers is an industry problem. A market such as Europe is counted on its own.</li>
              </ul>
              <ButtonWithIcon href="/signin" tone="dark" className="mt-7">Sign in as a KNCCI officer</ButtonWithIcon>
            </div>
            <div className="plate mr-7 mb-7 h-80 md:h-105">
              <img src="/images/ribbon-chamber.jpg" alt="A meeting table with a map" />
            </div>
          </section>
        </div>
      </main>
      <SiteFooter />
    </>
  );
}

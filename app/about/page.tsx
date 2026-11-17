import Link from "next/link";
import { PhotoHero, SiteFooter, SiteNav } from "@/components/site";

export default function AboutPage() {
  return (
    <div className="mkt">
      <SiteNav />
      <PhotoHero
        short
        kicker="About Soko"
        title={<>The Chamber’s public floor for Kenyan business.</>}
        sub="Soko is where the Kenya National Chamber of Commerce and Industry publishes a member, introduces a buyer, and hears what members say across counties."
      >
        <a className="btn btn-lime" href="#institution">The Chamber <span className="node" aria-hidden>↓</span></a>
        <a className="btn btn-ghost-light" href="#members">The three desks <span className="node" aria-hidden>↓</span></a>
      </PhotoHero>

      <section id="institution" className="mk-facts">
        <div className="mk-wrap">
          <p className="mk-label">Kenya National Chamber of Commerce and Industry</p>
          <h2>A membership body for trade, with a chapter in every county.</h2>
          <p className="lead">KNCCI works to protect the commercial and industrial interests of Kenyan business, and to advocate for a trading and investment environment in which an enterprise can expand. Membership runs from micro and small enterprises to medium and large firms. Before 2010 the Chamber worked from Nairobi and a set of regional offices. After the Constitution it established a national office and a county chapter in all 47 counties.</p>
          <ul className="mk-factgrid">
            <li><strong>What the Chamber already does.</strong> It leads trade missions and exhibitions, arranges business-to-business meetings, supports export documentation, and shares trade and investment information gathered from fairs, delegations, and county work.</li>
            <li><strong>Where the national office sits.</strong> 2nd Floor, Telkom Plaza–Orange House, Ralph Bunche Road, Nairobi. P.O. Box 47024-00100. Telephone +254 20 392 7000. General enquiries info@kenyachamber.or.ke. Membership membership@kenyachamber.or.ke.</li>
            <li><strong>What Soko is for.</strong> A buyer should be able to find a published Kenyan business after the fair is over. The Chamber should be the party that introduces the two sides. Officers should be able to hear a pattern in what members say, not only one complaint at a time.</li>
            <li><strong>What Soko does not do.</strong> It does not take payment, hold a cart, or carry the negotiation. After the introduction, the two sides continue directly.</li>
          </ul>
        </div>
      </section>

      <section id="members" className="mk-panel mk-panel--mist">
        <div className="mk-panel__copy">
          <p className="mk-label">01 — Members</p>
          <h2>Publish the business a buyer can read.</h2>
          <ul>
            <li>The public file carries the product, the monthly volume, the county, and the status of each licence.</li>
            <li>A certificate can be verified, submitted, in progress, or not started. The buyer sees that status. The scan stays with the member.</li>
            <li>A voice note, in Swahili or English, is cut into sections so the Chamber can group bee farmers, or everyone in one county who named the road.</li>
          </ul>
          <Link href="/signin" className="btn btn-dark">Sign in as a member <span className="node" aria-hidden>→</span></Link>
        </div>
        <div className="mk-panel__media photo-plate-light">
          <img src="/images/ribbon-member.jpg" alt="Honey jars on a packing table" />
        </div>
      </section>

      <section id="buyers" className="mk-panel mk-panel--forest">
        <div className="mk-panel__media photo-plate-dark">
          <img src="/images/ribbon-buyer.jpg" alt="A trade-fair table of produce" />
        </div>
        <div className="mk-panel__copy">
          <p className="mk-label">02 — Buyers, investors, and partners</p>
          <h2>Search the floor, then ask to be introduced.</h2>
          <ul>
            <li>Search by product, volume, and the certificates the shipment needs.</li>
            <li>The shortlist says why a business ranks where it does, including a business that is not yet ready for a buyer.</li>
            <li>The request goes to the Kenya National Chamber of Commerce and Industry. The commercial conversation starts only after that introduction.</li>
          </ul>
          <Link href="/directory" className="btn btn-lime">Browse published businesses <span className="node" aria-hidden>→</span></Link>
        </div>
      </section>

      <section id="chamber" className="mk-panel mk-panel--paper">
        <div className="mk-panel__copy">
          <p className="mk-label">03 — KNCCI officers</p>
          <h2>Hold the introduction, and hear the pattern.</h2>
          <ul>
            <li>The national secretariat sees every introduction, from the request through to the moment both sides have each other’s contacts.</li>
            <li>A county officer sees their own county in full, and other counties as counts rather than as named speakers.</li>
            <li>Roads named across several trades in one county are a place problem. A certificate named only by honey farmers is an industry problem. A market such as Europe is counted on its own.</li>
          </ul>
          <Link href="/signin" className="btn btn-dark">Sign in as a KNCCI officer <span className="node" aria-hidden>→</span></Link>
        </div>
        <div className="mk-panel__media photo-plate-light">
          <img src="/images/ribbon-chamber.jpg" alt="A meeting table with a map" />
        </div>
      </section>
      <SiteFooter />
    </div>
  );
}

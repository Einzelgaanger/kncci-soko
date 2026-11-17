"use client";

import { useState } from "react";
import { PhotoHero, SiteFooter, SiteNav } from "@/components/site";

export default function ContactPage() {
  const [sent, setSent] = useState(false);
  return (
    <div className="mkt">
      <SiteNav />
      <PhotoHero short kicker="National office" title={<>Write to the Kenya National Chamber of Commerce and Industry.</>} sub="Describe the business, the county, and the introduction you need. The Chamber replies from the national office.">
        <a className="btn btn-lime" href="#write">Write a note <span className="node" aria-hidden>↓</span></a>
      </PhotoHero>
      <section id="write" className="mk-contact">
        <form
          className="mk-form"
          onSubmit={(event) => {
            event.preventDefault();
            setSent(true);
          }}
        >
          <h2>Send a note to the Chamber</h2>
          <label>
            Name
            <input name="name" required autoComplete="name" />
          </label>
          <label>
            Work email
            <input name="email" type="email" required autoComplete="email" placeholder="name@chamber.or.ke" />
          </label>
          <label>
            Note
            <textarea name="note" required rows={5} placeholder="The business, the place, and the introduction you need." />
          </label>
          {sent ? <p className="mk-note">Received. The Chamber will reply to that email.</p> : null}
          <button className="btn btn-dark" type="submit">
            Send <span className="node" aria-hidden>→</span>
          </button>
        </form>
        <aside>
          <h2>National office</h2>
          <p>Kenya National Chamber of Commerce and Industry, 2nd Floor, Telkom Plaza–Orange House, Ralph Bunche Road, Nairobi. P.O. Box 47024-00100, Nairobi.</p>
          <p>Telephone +254 20 392 7000. General enquiries info@kenyachamber.or.ke. Membership membership@kenyachamber.or.ke.</p>
          <p>A buyer and a member do not write to each other on Soko. The Chamber makes the introduction, and the two sides continue on their own.</p>
        </aside>
      </section>
      <SiteFooter />
    </div>
  );
}

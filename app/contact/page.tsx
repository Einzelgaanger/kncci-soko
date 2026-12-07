"use client";

import { useSearchParams } from "next/navigation";
import { Suspense, useState } from "react";
import { ArrowDownIcon, ArrowRightIcon } from "lucide-react";
import { Glow, PhotoHero, SiteFooter, SiteNav } from "@/components/site";
import { useSoko } from "@/lib/store";

export default function ContactPage() {
  return <Suspense><ContactForm /></Suspense>;
}

function ContactForm() {
  const [sent, setSent] = useState(false);
  const { submitEnquiry } = useSoko();
  const businessId = useSearchParams().get("business") ?? undefined;
  return (
    <>
      <a className="skip" href="#main">Skip to main content</a>
      <SiteNav />
      <main id="main" tabIndex={-1} className="outline-none">
        <PhotoHero short kicker="National office" title={<>Write to the Kenya National Chamber of Commerce and Industry.</>} sub="Describe the business, the county, and the introduction you need. The Chamber replies from the national office.">
          <a className="btn-pill btn-pill--lime" href="#write">Write a note <ArrowDownIcon aria-hidden /></a>
        </PhotoHero>
        <section id="write" className="mx-auto grid max-w-6xl gap-8 px-4 py-16 md:py-24 lg:grid-cols-[1.1fr_0.9fr] lg:gap-12">
          <form
            className="card p-6! md:p-8!"
            onSubmit={(event) => {
              event.preventDefault();
              const form = new FormData(event.currentTarget);
              submitEnquiry({
                name: String(form.get("name") ?? ""),
                email: String(form.get("email") ?? ""),
                note: String(form.get("note") ?? ""),
                businessId,
              });
              setSent(true);
            }}
          >
            <h2 className="text-2xl font-semibold">Send a note to the Chamber</h2>
            <span className="eyebrow-rule mt-3 w-16" aria-hidden />
            <label className="field mt-6">
              Name
              <input name="name" required autoComplete="name" />
            </label>
            <label className="field">
              Work email
              <input name="email" type="email" required autoComplete="email" placeholder="name@chamber.or.ke" />
            </label>
            <label className="field">
              Note
              <textarea name="note" required rows={5} placeholder="The business, the place, and the introduction you need." />
            </label>
            <div aria-live="polite">{sent ? <p className="note-ok mt-4">Received. The Chamber will reply to that email.</p> : null}</div>
            <button className="btn-pill mt-6" type="submit">
              Send <ArrowRightIcon aria-hidden />
            </button>
          </form>
          <aside className="relative isolate overflow-hidden rounded-xl bg-mist p-6 ring-1 ring-forest/5 md:p-8">
            <Glow className="opacity-70" />
            <h2 className="text-2xl font-semibold">National office</h2>
            <span className="eyebrow-rule mt-3 w-16" aria-hidden />
            <div className="mt-6 space-y-4 text-slate-700">
              <p>Kenya National Chamber of Commerce and Industry, 2nd Floor, Telkom Plaza–Orange House, Ralph Bunche Road, Nairobi. P.O. Box 47024-00100, Nairobi.</p>
              <p>Telephone +254 20 392 7000. General enquiries info@kenyachamber.or.ke. Membership membership@kenyachamber.or.ke.</p>
              <p>A buyer and a member do not write to each other on Soko. The Chamber makes the introduction, and the two sides continue on their own.</p>
            </div>
          </aside>
        </section>
      </main>
      <SiteFooter />
    </>
  );
}

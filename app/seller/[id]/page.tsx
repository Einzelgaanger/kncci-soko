"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useState } from "react";
import { ShopFrame } from "@/components/shop";
import { num, unitWord, verificationLabel } from "@/lib/format";
import { useSoko } from "@/lib/store";
import { SESSION_BUSINESS_ID } from "@/lib/types";

export default function SellerPage() {
  const params = useParams<{ id: string }>();
  const { businesses, role, actor, inquiries, requestIntroduction, sessionBusiness } = useSoko();
  const business = businesses.find((item) => item.id === params.id);
  const [note, setNote] = useState("");
  const [sent, setSent] = useState<string | null>(null);

  if (!business) {
    return (
      <ShopFrame>
        <p className="p-8 text-sm">That business is not on Soko.</p>
      </ShopFrame>
    );
  }

  const existing = inquiries.find(
    (item) => item.businessId === business.id && item.actorId === actor.id && item.status !== "closed",
  );
  const ownProfile = role === "business" && business.id === sessionBusiness.id;
  const activeCerts = business.certifications.filter((item) => item.status === "active");

  return (
    <ShopFrame sector={business.sector}>
      <main className="mx-auto grid max-w-[1100px] items-start gap-4 px-3 py-5 sm:px-4 lg:grid-cols-[1fr_20rem]">
        <article className="rounded-lg border border-line bg-white">
          {business.products[0] ? (
            <img src={business.products[0].image} alt="" className="aspect-[2/1] w-full rounded-t-lg object-cover" />
          ) : null}
          <div className="p-5 sm:p-6">
            <p className="text-xs font-medium uppercase tracking-wide text-brassink">{business.sector}</p>
            <h1 className="mt-1 text-3xl font-semibold tracking-tight">{business.name}</h1>
            <p className="mt-1 text-sm text-muted">
              {business.town}, {business.county} · Member since {business.memberSince} · {verificationLabel(business.verified)}
            </p>
            <p className="mt-4 max-w-2xl text-sm leading-relaxed">{business.summary}</p>
            <p className="mt-3 text-sm text-muted">
              Contact on the profile: {business.contact.name}, {business.contact.role}
            </p>

            <h2 className="mb-2 mt-8 text-lg font-semibold">What they offer</h2>
            <ul className="divide-y divide-line border-y border-line">
              {business.products.map((product) => (
                <li key={product.id} className="grid gap-3 py-4 sm:grid-cols-[7rem_1fr]">
                  <img src={product.image} alt="" className="h-24 w-full rounded object-cover sm:w-28" />
                  <div>
                    <p className="font-medium">{product.name}</p>
                    <p className="mt-1 text-sm leading-relaxed text-muted">{product.summary}</p>
                    <p className="mt-2 text-sm">
                      About {num(product.monthlyCapacity)} {unitWord(product.unit, product.monthlyCapacity)} a month
                      {" · "}from {num(product.minOrder)} {unitWord(product.unit, product.minOrder)}
                      {" · "}{product.season}
                    </p>
                  </div>
                </li>
              ))}
            </ul>

            <h2 className="mb-2 mt-8 text-lg font-semibold">Markets</h2>
            <p className="text-sm">{business.targetMarkets.join(" · ")}</p>

            {activeCerts.length > 0 ? (
              <>
                <h2 className="mb-2 mt-8 text-lg font-semibold">Certifications on file</h2>
                <ul className="space-y-1 text-sm">
                  {activeCerts.map((item) => (
                    <li key={item.name}>{item.name}</li>
                  ))}
                </ul>
              </>
            ) : null}

            {business.investment.seeking ? (
              <>
                <h2 className="mb-2 mt-8 text-lg font-semibold">Open to investment</h2>
                <p className="text-sm leading-relaxed">
                  {business.investment.ticket}. {business.investment.useOfFunds}
                </p>
              </>
            ) : null}
          </div>
        </article>

        <aside className="rounded-lg border border-line bg-white p-5 lg:sticky lg:top-28">
          {ownProfile ? (
            <>
              <h2 className="text-lg font-semibold">Your public profile</h2>
              <p className="mt-2 text-sm leading-relaxed text-muted">
                This is what investors and international buyers see. Edit the summary, markets, and certificates from your desk.
              </p>
              <Link href="/business/profile" className="mt-4 block rounded-full bg-pine py-2 text-center text-sm font-medium text-cream">
                Edit profile
              </Link>
            </>
          ) : role === "market" ? (
            existing || sent ? (
              <>
                <h2 className="text-lg font-semibold">Introduction requested</h2>
                <p className="mt-2 text-sm leading-relaxed text-muted">
                  KNCCI has your note. When the secretariat introduces you, continue directly with {business.shortName}.
                </p>
                <Link href="/introductions" className="mt-4 block text-sm font-medium text-canopy hover:underline">
                  See your introductions
                </Link>
              </>
            ) : (
              <form
                onSubmit={(event) => {
                  event.preventDefault();
                  const message = note.trim();
                  if (!message) return;
                  const id = requestIntroduction(business.id, message);
                  if (id) setSent(id);
                }}
              >
                <h2 className="text-lg font-semibold">Request an introduction</h2>
                <p className="mt-2 text-sm leading-relaxed text-muted">
                  Tell KNCCI what you are looking for. The chamber introduces you. From there you and {business.shortName} continue directly.
                </p>
                <label className="mt-3 block text-sm font-medium" htmlFor="interest">
                  Your interest
                </label>
                <textarea
                  id="interest"
                  required
                  rows={4}
                  value={note}
                  onChange={(event) => setNote(event.target.value)}
                  placeholder={actor.kind === "investor" ? "Ticket, sector, and what you want to understand." : "Product, volume, and the market you buy for."}
                  className="mt-1 w-full rounded-md border border-line px-3 py-2 text-sm"
                />
                <button className="mt-3 w-full rounded-full bg-pine py-2 text-sm font-medium text-cream" type="submit">
                  Ask KNCCI to introduce us
                </button>
              </form>
            )
          ) : (
            <>
              <h2 className="text-lg font-semibold">Request an introduction</h2>
              <p className="mt-2 text-sm leading-relaxed text-muted">
                Sign in as an investor, international buyer, or partner. KNCCI connects you, and the conversation continues between you and the business.
              </p>
              <Link href="/enter" className="mt-4 block rounded-full bg-pine py-2 text-center text-sm font-medium text-cream">
                Sign in
              </Link>
            </>
          )}
          {business.id === SESSION_BUSINESS_ID && role !== "business" ? (
            <p className="mt-4 text-xs text-muted">Sample member profile for this demonstration.</p>
          ) : null}
        </aside>
      </main>
    </ShopFrame>
  );
}

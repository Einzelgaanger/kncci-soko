"use client";

import Link from "next/link";
import { InquiryCard } from "@/components/records";
import { ShopFrame } from "@/components/shop";
import { useSoko } from "@/lib/store";

export default function IntroductionsPage() {
  const { role, actor, inquiries } = useSoko();
  const mine = inquiries.filter((item) => item.actorId === actor.id);

  return (
    <ShopFrame>
      <main className="mx-auto max-w-3xl px-3 py-5 sm:px-4">
        <h1 className="text-2xl font-semibold tracking-tight">Your introductions</h1>
        <p className="mt-1 text-sm text-muted">
          KNCCI receives the request and makes the introduction. After that, you continue directly with the business.
        </p>
        {role !== "market" ? (
          <p className="mt-4 rounded-lg border border-line bg-white p-5 text-sm">
            Sign in as a buyer, investor, or partner to see introductions from this account.{" "}
            <Link className="font-medium text-canopy hover:underline" href="/enter">
              Choose an account
            </Link>
          </p>
        ) : mine.length === 0 ? (
          <p className="mt-4 rounded-lg border border-line bg-white p-5 text-sm">
            None yet. Open a business profile and ask KNCCI for an introduction.{" "}
            <Link className="font-medium text-canopy hover:underline" href="/">
              Browse businesses
            </Link>
          </p>
        ) : (
          <div className="mt-4 space-y-4">
            <p className="text-sm text-muted">{actor.org}</p>
            {mine.map((inquiry) => (
              <InquiryCard key={inquiry.id} inquiry={inquiry} audience="market" />
            ))}
          </div>
        )}
      </main>
    </ShopFrame>
  );
}

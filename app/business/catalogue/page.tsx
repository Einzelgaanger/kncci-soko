"use client";

import Link from "next/link";
import { PageIntro } from "@/components/ui";
import { num, unitWord } from "@/lib/format";
import { useSoko } from "@/lib/store";

export default function OfferingsPage() {
  const { sessionBusiness } = useSoko();
  return (
    <div>
      <PageIntro
        kicker="Offerings"
        title="What appears on your profile."
        lede="Buyers and investors read these lines on the public profile. A live Soko would let you add a product, a photo, and a volume."
        action={
          <Link href={`/seller/${sessionBusiness.id}`} className="rounded-full bg-pine px-4 py-2 text-sm text-cream">
            View public profile
          </Link>
        }
      />
      <div className="space-y-3">
        {sessionBusiness.products.map((product) => (
          <article key={product.id} className="flex flex-wrap gap-4 rounded-3xl border border-line bg-paper p-4">
            <img src={product.image} alt="" className="h-24 w-24 rounded-2xl object-cover" />
            <div className="min-w-0 flex-1">
              <h2 className="font-display text-2xl">{product.name}</h2>
              <p className="text-sm text-muted">{product.summary}</p>
              <p className="mt-1 text-sm text-muted">
                From {num(product.minOrder)} {unitWord(product.unit, product.minOrder)} · about {num(product.monthlyCapacity)} {unitWord(product.unit, product.monthlyCapacity)} a month · {product.season}
              </p>
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}

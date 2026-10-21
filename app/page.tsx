"use client";

import { Suspense, useMemo } from "react";
import { useSearchParams } from "next/navigation";
import { BusinessProfileCard, ShopFrame } from "@/components/shop";
import { useSoko } from "@/lib/store";

function Marketplace() {
  const params = useSearchParams();
  const query = (params.get("q") ?? "").trim();
  const sector = params.get("sector") ?? "";
  const { businesses } = useSoko();
  const items = useMemo(() => {
    const q = query.toLowerCase();
    return businesses.filter((business) => {
      const sectorOk = !sector || business.sector === sector;
      const text = [
        business.name,
        business.summary,
        business.sector,
        business.town,
        business.county,
        ...business.products.map((product) => `${product.name} ${product.summary}`),
        ...business.targetMarkets,
      ]
        .join(" ")
        .toLowerCase();
      return sectorOk && (!q || text.includes(q));
    });
  }, [businesses, query, sector]);

  const title = query ? `Businesses matching “${query}”` : sector ? sector : "Member businesses";

  return (
    <ShopFrame query={query} sector={sector}>
      <main className="mx-auto max-w-[1440px] px-3 py-5 sm:px-4">
        <div className="mb-4 max-w-3xl">
          <h1 className="text-2xl font-semibold tracking-tight">{title}</h1>
          <p className="mt-1 text-sm leading-relaxed text-muted">
            {items.length} profile{items.length === 1 ? "" : "s"}. Open a business, then ask KNCCI for an introduction. The commercial conversation continues between you and them.
          </p>
        </div>
        {items.length === 0 ? (
          <div className="rounded-lg border border-line bg-white p-8">
            <p className="text-lg font-medium">No businesses match.</p>
            <p className="mt-1 text-sm text-muted">Try honey, avocado, coffee, or a sector above.</p>
          </div>
        ) : (
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
            {items.map((business) => (
              <BusinessProfileCard key={business.id} business={business} />
            ))}
          </div>
        )}
      </main>
    </ShopFrame>
  );
}

export default function HomePage() {
  return (
    <Suspense fallback={<div className="bg-cream p-8 text-sm text-muted">Opening the marketplace…</div>}>
      <Marketplace />
    </Suspense>
  );
}

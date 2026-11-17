"use client";

import { useSoko } from "@/lib/store";

export default function OfferingsPage() {
  const { state, user } = useSoko();
  const member = state.members.find((item) => item.id === user?.memberId);
  return (
    <div>
      <h1 className="font-display text-4xl">Offerings</h1>
      <ul className="mt-4 space-y-3">
        {member?.products.map((product) => (
          <li key={product.id}><span className="font-bold">{product.name}</span> · {product.monthlyVolume} {product.unit} a month</li>
        ))}
      </ul>
    </div>
  );
}

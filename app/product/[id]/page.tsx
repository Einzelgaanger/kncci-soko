"use client";

import { useParams, useRouter } from "next/navigation";
import { useEffect } from "react";
import { findListing } from "@/lib/catalog";
import { useSoko } from "@/lib/store";

export default function ProductRedirect() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const { businesses } = useSoko();

  useEffect(() => {
    const listing = findListing(businesses, params.id);
    router.replace(listing ? `/seller/${listing.business.id}` : "/");
  }, [businesses, params.id, router]);

  return <p className="p-8 text-sm text-muted">Opening the business profile…</p>;
}

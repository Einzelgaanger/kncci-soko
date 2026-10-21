"use client";

import { useRouter } from "next/navigation";
import { useEffect } from "react";

export default function OrdersRedirect() {
  const router = useRouter();
  useEffect(() => {
    router.replace("/introductions");
  }, [router]);
  return <p className="p-8 text-sm text-muted">Opening your introductions…</p>;
}

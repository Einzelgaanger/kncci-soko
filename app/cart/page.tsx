"use client";

import { useRouter } from "next/navigation";
import { useEffect } from "react";

export default function CartRedirect() {
  const router = useRouter();
  useEffect(() => {
    router.replace("/");
  }, [router]);
  return <p className="p-8 text-sm text-muted">Opening the marketplace…</p>;
}

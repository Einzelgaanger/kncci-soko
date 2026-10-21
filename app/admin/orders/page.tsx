"use client";

import { useRouter } from "next/navigation";
import { useEffect } from "react";

export default function AdminOrdersRedirect() {
  const router = useRouter();
  useEffect(() => {
    router.replace("/admin");
  }, [router]);
  return <p className="p-8 text-sm text-muted">Opening the KNCCI desk…</p>;
}
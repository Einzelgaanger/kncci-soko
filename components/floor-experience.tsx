"use client";

import { useState } from "react";
import { honeyHalls, FloorPlan } from "./floor";
import { Button } from "./ui";
import type { Business } from "@/lib/types";

export function FloorExperience({
  businesses,
  hrefFor,
}: {
  businesses: Business[];
  hrefFor?: (id: string) => string;
}) {
  const [mode, setMode] = useState<"clustered" | "legacy">("clustered");
  return (
    <div>
      <div className="mb-4 flex flex-wrap items-center gap-2">
        <Button tone={mode === "clustered" ? "primary" : "ghost"} onClick={() => setMode("clustered")}>
          Sector halls
        </Button>
        <Button tone={mode === "legacy" ? "primary" : "ghost"} onClick={() => setMode("legacy")}>
          Uhuru Gardens layout
        </Button>
      </div>
      <p className="mb-4 max-w-3xl text-sm leading-relaxed text-muted">
        {mode === "clustered"
          ? `Honey sits together. ${honeyHalls(businesses, "clustered")} A buyer can compare suppliers in one place.`
          : `This is the walk a honey buyer had. ${honeyHalls(businesses, "legacy")} Highlighted cards are honey.`}
      </p>
      <FloorPlan mode={mode} businesses={businesses} hrefFor={hrefFor} />
    </div>
  );
}

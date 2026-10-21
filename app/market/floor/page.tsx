"use client";

import { FloorExperience } from "@/components/floor-experience";
import { PageIntro } from "@/components/ui";
import { events } from "@/lib/data";
import { useSoko } from "@/lib/store";

export default function FloorPage() {
  const { businesses } = useSoko();
  const upcoming = events.find((item) => item.status === "upcoming");
  return (
    <div>
      <PageIntro
        kicker={upcoming?.name}
        title="Walk the floor before you fly."
        lede="At Uhuru Gardens a buyer of honey found one supplier and then crossed the venue for the next. Mombasa Trade Week groups members by sector. Switch layouts to see the difference, then open a stand."
      />
      <FloorExperience businesses={businesses} hrefFor={(id) => `/market/business/${id}`} />
    </div>
  );
}

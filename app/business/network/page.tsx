"use client";

import { PageIntro, Panel, Button, Pill } from "@/components/ui";
import { actors, mentors } from "@/lib/data";
import { formatAmount } from "@/lib/format";
import { mentorFit } from "@/lib/insights";
import { capacityOf, certStatus } from "@/lib/match";
import { useSoko } from "@/lib/store";

export default function NetworkPage() {
  const { sessionBusiness, businesses, mentorRequests, requestMentor } = useSoko();
  const honey = businesses.filter((item) => item.sector === "Honey & Apiculture");
  const orderedMentors = mentorFit(sessionBusiness, mentors);
  const elena = actors.find((actor) => actor.id === "elena");

  return (
    <div>
      <PageIntro
        kicker="Network & mentorship"
        title="Some opportunities are larger than one member."
        lede={sessionBusiness.collaboration}
      />
      <Panel>
        <p className="text-[11px] uppercase tracking-[0.16em] text-brassink">Aggregation against a live brief</p>
        <h2 className="mt-1 font-display text-3xl">
          {elena?.org} needs {formatAmount(elena?.minMonthly ?? 0, "kg")} a month
        </h2>
        <ul className="mt-4 divide-y divide-line">
          {honey.map((business) => (
            <li key={business.id} className="flex flex-wrap items-center justify-between gap-3 py-3 text-sm">
              <div>
                <p className="font-medium">
                  {business.shortName}
                  {business.id === sessionBusiness.id ? " · you" : ""}
                </p>
                <p className="text-muted">{business.town}</p>
              </div>
              <div className="text-right">
                <p>{formatAmount(capacityOf(business, "kg"), "kg")} / month</p>
                <p className="text-muted">
                  Organic {certStatus(business, "Organic").replace("-", " ")} · Fairtrade{" "}
                  {certStatus(business, "Fairtrade").replace("-", " ")}
                </p>
              </div>
            </li>
          ))}
        </ul>
        <p className="mt-2 text-sm text-muted">
          Together the three honey members clear the volume. Only Kitui Blossom currently holds both Organic and Fairtrade.
          A combined offer is a chamber conversation, not a listing.
        </p>
      </Panel>

      <h2 className="mb-3 mt-8 font-display text-3xl">People who have done this before</h2>
      <div className="grid gap-4 md:grid-cols-2">
        {orderedMentors.map((mentor) => {
          const asked = mentorRequests.includes(mentor.id);
          const close = mentor.sectors.length === 0 || mentor.sectors.includes(sessionBusiness.sector);
          return (
            <Panel key={mentor.id}>
              <div className="flex items-start justify-between gap-3">
                <div>
                  <h3 className="font-display text-2xl">{mentor.name}</h3>
                  <p className="text-sm text-muted">
                    {mentor.org} · {mentor.years} years
                  </p>
                </div>
                {close ? <Pill tone="good">Close to your sector</Pill> : <Pill>Cross-cutting</Pill>}
              </div>
              <p className="mt-3 text-sm leading-relaxed">{mentor.offers}</p>
              {asked ? (
                <p className="mt-4 text-sm text-canopy">KNCCI has the request and will ask whether a conversation is possible this month.</p>
              ) : (
                <Button className="mt-4" tone="ghost" onClick={() => requestMentor(mentor.id)}>
                  Ask KNCCI to connect us
                </Button>
              )}
            </Panel>
          );
        })}
      </div>
    </div>
  );
}

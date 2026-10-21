import Link from "next/link";
import { halls } from "@/lib/data";
import { distanceLabel } from "@/lib/format";
import type { Business } from "@/lib/types";
import type { HallId } from "@/lib/types";

export function FloorPlan({
  mode,
  businesses,
  hrefFor,
}: {
  mode: "clustered" | "legacy";
  businesses: Business[];
  hrefFor?: (id: string) => string;
}) {
  return (
    <div>
      <div className="mb-3 rounded-2xl bg-pine px-4 py-3 text-sm text-cream">
        Entrance. Visitors start here and move into the halls.
      </div>
      <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
        {halls.map((hall) => {
          const occupants = businesses.filter((business) =>
            mode === "legacy" ? business.uhuru.legacyHall === hall.id : business.hall === hall.id,
          );
          return (
            <section key={hall.id} className="rounded-3xl border border-line bg-paper p-4">
              <div className="flex items-baseline justify-between gap-3">
                <h3 className="font-display text-2xl">Hall {hall.id}</h3>
                <p className="text-right text-xs text-muted">{mode === "clustered" ? hall.name : "Mixed placement"}</p>
              </div>
              {mode === "clustered" ? <p className="mt-1 text-sm text-muted">{hall.blurb}</p> : null}
              <ul className="mt-3 space-y-2">
                {occupants.length === 0 ? <li className="text-sm text-muted">No exhibitors in this hall.</li> : null}
                {occupants.map((business) => {
                  const honey = business.sector === "Honey & Apiculture";
                  const body = (
                    <span className="block">
                      <span className="flex items-center justify-between gap-2">
                        <span className="font-medium">{business.shortName}</span>
                        {mode === "legacy" ? (
                          <span className="text-[11px] uppercase tracking-wide text-muted">
                            {distanceLabel(business.uhuru.distance)}
                          </span>
                        ) : (
                          <span className="text-[11px] text-muted">{business.town}</span>
                        )}
                      </span>
                      <span className="mt-0.5 block text-xs text-muted">{business.sector}</span>
                    </span>
                  );
                  const className = `block rounded-2xl border px-3 py-2 ${honey ? "border-brass/40 bg-brasssoft" : "border-line bg-white"}`;
                  return (
                    <li key={business.id}>
                      {hrefFor ? (
                        <Link href={hrefFor(business.id)} className={className}>
                          {body}
                        </Link>
                      ) : (
                        <div className={className}>{body}</div>
                      )}
                    </li>
                  );
                })}
              </ul>
            </section>
          );
        })}
      </div>
    </div>
  );
}

export function honeyHalls(businesses: Business[], mode: "clustered" | "legacy"): string {
  const honey = businesses.filter((business) => business.sector === "Honey & Apiculture");
  const unique = new Set<HallId>();
  honey.forEach((business) => unique.add(mode === "legacy" ? business.uhuru.legacyHall : business.hall));
  const names = honey.map((business) => `${business.shortName} in Hall ${mode === "legacy" ? business.uhuru.legacyHall : business.hall}`);
  return `${names.join("; ")}. That is ${unique.size} ${unique.size === 1 ? "hall" : "halls"}.`;
}

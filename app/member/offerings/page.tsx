"use client";

import { PageHeader, PortalSection, ShareBar, StatCard } from "@/components/portal";
import { MONTH_NAMES, monthlyKg } from "@/lib/read";
import { useSoko } from "@/lib/store";

export default function OfferingsPage() {
  const { state, user, updateProducts } = useSoko();
  const member = state.members.find((item) => item.id === user?.memberId);
  if (!member) return null;
  const mine = monthlyKg(member);
  const sectorKg = state.members.filter((item) => item.published && !item.held && item.sector === member.sector).reduce((sum, item) => sum + monthlyKg(item), 0);
  const share = sectorKg ? Math.round((mine / sectorKg) * 100) : 0;
  return (
    <>
      <PageHeader title="Offerings" subtitle={`${member.name} publishes ${mine.toLocaleString("en-GB")} kg a month in ${member.sector}. That is ${share}% of the published volume in the same sector.`} />
      <div className="portal-metrics">
        <StatCard label="Your volume" value={mine.toLocaleString("en-GB")} detail="kg / month" />
        <StatCard label="Sector published" value={sectorKg.toLocaleString("en-GB")} detail="kg / month" />
        <StatCard label="Your share" value={`${share}%`} />
        <StatCard label="Products" value={member.products.length} />
      </div>
      <PortalSection title="Your share of published supply" desc="National volume in your sector, compared with your file.">
        <ShareBar label={`${member.sector[0].toUpperCase()}${member.sector.slice(1)}`} pct={share} detail={`${mine.toLocaleString("en-GB")} kg of ${sectorKg.toLocaleString("en-GB")} kg published nationally`} />
      </PortalSection>
      <PortalSection title="What is on the public file" desc="Edits save as you type. Minimum is the smallest lot the file will move. Tap a month to mark the season.">
        {member.products.map((product) => {
          const kg = product.monthlyVolume ?? 0;
          const update = (patch: Partial<typeof product>) => updateProducts(member.id, member.products.map((item) => item.id === product.id ? { ...item, ...patch } : item));
          return (
            <div key={product.id} className="offer-card">
              <div className="offer-card__fields">
                <label>
                  <span>Product</span>
                  <input className="find" value={product.name} onChange={(event) => update({ name: event.target.value })} />
                </label>
                <label>
                  <span>{product.unit} per month</span>
                  <input className="find" type="number" min={0} value={kg} onChange={(event) => update({ monthlyVolume: Number(event.target.value) })} />
                </label>
                <label>
                  <span>Minimum order ({product.unit})</span>
                  <input className="find" type="number" min={0} value={product.minQty ?? 0} onChange={(event) => update({ minQty: Number(event.target.value) })} />
                </label>
                {member.products.length > 1 ? (
                  <div>
                    <span>Share of your volume</span>
                    <strong>{mine ? Math.round((kg / mine) * 100) : 0}%</strong>
                  </div>
                ) : null}
              </div>
              <div className="offer-card__season" role="group" aria-label={`Season for ${product.name}`}>
                <span>Season</span>
                <div>
                  {MONTH_NAMES.map((name, index) => {
                    const month = index + 1;
                    const on = product.seasonMonths.includes(month);
                    return (
                      <button
                        key={name}
                        type="button"
                        className="month-toggle"
                        aria-pressed={on}
                        onClick={() => update({ seasonMonths: on ? product.seasonMonths.filter((value) => value !== month) : [...product.seasonMonths, month].sort((a, b) => a - b) })}
                      >
                        {name}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          );
        })}
      </PortalSection>
    </>
  );
}

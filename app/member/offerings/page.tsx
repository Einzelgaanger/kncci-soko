"use client";

import { PageHeader, PortalSection, ShareBar, StatCard } from "@/components/portal";
import { monthlyKg } from "@/lib/read";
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
        <ShareBar label={`${member.sector} · your kg`} pct={share} detail={`${mine.toLocaleString("en-GB")} kg of ${sectorKg.toLocaleString("en-GB")} kg published nationally`} />
      </PortalSection>
      <PortalSection title="What is on the public file" desc="Season months are the months numbered on the product. Minimum is the smallest lot the file will move.">
        <div className="table-wrap">
          <table className="obj-table">
            <thead><tr><th>Product</th><th>kg / month</th><th>Share of you</th><th>Minimum</th><th>Season</th></tr></thead>
            <tbody>
              {member.products.map((product) => {
                const kg = product.monthlyVolume ?? 0;
                return (
                  <tr key={product.id}>
                    <td><input className="find" aria-label="Product name" value={product.name} onChange={(event) => updateProducts(member.id, member.products.map((item) => item.id === product.id ? { ...item, name: event.target.value } : item))} /></td>
                    <td className="num"><input className="find" aria-label="Monthly volume" type="number" value={product.monthlyVolume ?? 0} onChange={(event) => updateProducts(member.id, member.products.map((item) => item.id === product.id ? { ...item, monthlyVolume: Number(event.target.value) } : item))} /></td>
                    <td className="num">{mine ? Math.round((kg / mine) * 100) : 0}%</td>
                    <td className="num"><input className="find" aria-label="Minimum" type="number" value={product.minQty ?? 0} onChange={(event) => updateProducts(member.id, member.products.map((item) => item.id === product.id ? { ...item, minQty: Number(event.target.value) } : item))} /></td>
                    <td>
                      <span className="flex flex-wrap gap-1">
                        {Array.from({ length: 12 }, (_, month) => month + 1).map((month) => {
                          const on = product.seasonMonths.includes(month);
                          return <button key={month} type="button" className="chip" style={on ? { background: "#D3F36B" } : undefined} aria-pressed={on} onClick={() => updateProducts(member.id, member.products.map((item) => item.id === product.id ? { ...item, seasonMonths: on ? item.seasonMonths.filter((value) => value !== month) : [...item.seasonMonths, month].sort((a, b) => a - b) } : item))}>{month}</button>;
                        })}
                      </span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </PortalSection>
    </>
  );
}

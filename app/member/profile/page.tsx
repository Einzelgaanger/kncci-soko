"use client";

import { Suspense, type ReactNode } from "react";
import { useSearchParams } from "next/navigation";
import { StatusChip, Tabs } from "@/components/chrome";
import { Glyph } from "@/components/glyphs";
import { CountyPanel, PageHeader, PortalSection, StatCard } from "@/components/portal";
import { countyOf } from "@/lib/hearing";
import { MONTH_NAMES, marketName, monthlyKg, placePath, stageLabel, verifiedDocs } from "@/lib/read";
import { useSoko } from "@/lib/store";
import type { DocStatus } from "@/lib/types";

function Field({ label, children, className }: { label: string; children: ReactNode; className?: string }) {
  return (
    <div className="prop">
      <span className="prop-label"><Glyph name={label} />{label}</span>
      <strong className={className}>{children}</strong>
    </div>
  );
}

function Profile() {
  const search = useSearchParams();
  const tab = search.get("tab") ?? "identity";
  const { state, user, setDocument } = useSoko();
  const member = state.members.find((item) => item.id === user?.memberId);
  if (!member) return null;
  const statuses: DocStatus[] = ["submitted", "in_progress", "not_started", "missing"];
  const sections = state.sections.filter((section) => section.speakerId === member.id);
  const byType = ["identity", "fact", "complaint", "ask"].map((type) => ({ type, n: sections.filter((section) => section.type === type).length }));
  return (
    <>
      <PageHeader title="Profile" subtitle="The public file, the documents you can update, and a count of what you have already said. Complaints stay with the Chamber." />
      <div className="portal-metrics">
        <StatCard label="Volume" value={monthlyKg(member).toLocaleString("en-GB")} detail="kg / month" />
        <StatCard label="Documents" value={`${verifiedDocs(member)}/${member.documents.length}`} />
        <StatCard label="Readiness" value={stageLabel(member)} />
        <StatCard label="Sections" value={sections.length} href="/member/voice" />
      </div>
      <Tabs current={tab} tabs={["identity", "place", "products", "licences", "markets", "investment", "voice"].map((id) => ({ id, label: id[0].toUpperCase() + id.slice(1) }))} />
      {tab === "identity" ? (
        <PortalSection title="Identity" desc="What a buyer reads at the top of your public file.">
          <div className="prop-grid wide">
            <Field label="Business">{member.name}</Field>
            <Field label="Contact">{member.contact}</Field>
            <Field label="Sector" className="capitalize">{member.sector}</Field>
            <Field label="Place">{placePath(member.placeId, state.gazetteer)}</Field>
            <Field label="Published">{member.published ? "Yes" : "No"}{member.held ? " · held by the Chamber" : ""}</Field>
            <Field label="Record" className="mono">{member.id}</Field>
          </div>
        </PortalSection>
      ) : null}
      {tab === "place" ? (
        <PortalSection title="Place" desc="Where the Chamber files your business.">
          <CountyPanel
            path={placePath(member.placeId, state.gazetteer)}
            peers={state.members.filter((item) => item.published && !item.held && item.id !== member.id && countyOf(item.placeId, state.gazetteer) === countyOf(member.placeId, state.gazetteer)).length}
          />
        </PortalSection>
      ) : null}
      {tab === "products" ? (
        <PortalSection title="Products" desc="Volume, minimum order and season as published.">
          <div className="table-wrap">
            <table className="obj-table">
              <thead><tr><th>Product</th><th className="num">Per month</th><th className="num">Minimum order</th><th>Season</th></tr></thead>
              <tbody>
                {member.products.map((product) => (
                  <tr key={product.id}>
                    <td>{product.name}</td>
                    <td className="num">{product.monthlyVolume != null ? `${product.monthlyVolume.toLocaleString("en-GB")} ${product.unit}` : "—"}</td>
                    <td className="num">{product.minQty != null ? `${product.minQty.toLocaleString("en-GB")} ${product.unit}` : "—"}</td>
                    <td>{product.seasonMonths.length === 12 ? "All year" : product.seasonMonths.map((month) => MONTH_NAMES[month - 1]).join(", ") || "—"}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </PortalSection>
      ) : null}
      {tab === "licences" ? (
        <PortalSection title="Licences" desc="Update a status or attach a scan. The Chamber verifies it.">
          {member.documents.map((document) => {
            const recorded = document.status === "verified" || document.status === "expired";
            return (
              <div key={document.type} className="desk-row flex-wrap">
                <div>
                  <strong>{document.type}</strong>
                  <span className="text-sm text-muted">
                    {recorded
                      ? `Recorded by the Chamber.${document.expiry ? ` Valid to ${document.expiry}.` : ""}`
                      : document.returnedReason ? `Returned: ${document.returnedReason}` : document.fileName ? `Scan: ${document.fileName}` : "No scan attached."}
                  </span>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <StatusChip status={document.status} />
                  {recorded ? null : (
                    <>
                      <select
                        className="find w-auto"
                        aria-label={`Status of ${document.type}`}
                        value={statuses.includes(document.status) ? document.status : "not_started"}
                        onChange={(event) => {
                          const next = event.target.value as DocStatus;
                          setDocument(member.id, document.type, next, next === "submitted" ? "scan.pdf" : undefined);
                        }}
                      >
                        {statuses.map((status) => <option key={status} value={status}>{status[0].toUpperCase() + status.slice(1).replaceAll("_", " ")}</option>)}
                      </select>
                      <label className="btn-pill btn-pill--ghost btn-pill--sm cursor-pointer">
                        Attach scan
                        <input type="file" className="sr-only" aria-label={`Scan for ${document.type}`} onChange={(event) => {
                          const file = event.target.files?.[0];
                          if (file) setDocument(member.id, document.type, "submitted", file.name);
                        }} />
                      </label>
                    </>
                  )}
                </div>
              </div>
            );
          })}
        </PortalSection>
      ) : null}
      {tab === "markets" ? (
        <PortalSection title="Markets" desc="Where you want to sell, and where you have sold before.">
          <div className="prop-grid">
            <Field label="Target markets">{member.targetMarkets.map(marketName).join(", ") || "None yet"}</Field>
            <Field label="Export experience">{member.exportExperience.map(marketName).join(", ") || "None on file"}</Field>
          </div>
        </PortalSection>
      ) : null}
      {tab === "investment" ? (
        <PortalSection title="Investment" desc="Investors see the band and the use of funds, never your accounts.">
          <div className="prop-grid wide">
            {member.seekingInvestment ? (
              <>
                <Field label="Instrument" className="capitalize">{member.seekingInvestment.instrument}</Field>
                <Field label="Band">{member.seekingInvestment.band}</Field>
                <Field label="Stage" className="capitalize">{member.seekingInvestment.stage}</Field>
                <Field label="Use of funds">{member.seekingInvestment.useOfFunds}</Field>
              </>
            ) : <Field label="Raising">Not raising at the moment</Field>}
          </div>
        </PortalSection>
      ) : null}
      {tab === "voice" ? (
        <PortalSection title="Voice" desc="A count of what you have said in hearings.">
          <div className="table-wrap">
            <table className="obj-table">
              <thead><tr><th>Kind</th><th className="num">Sections</th></tr></thead>
              <tbody>{byType.map((row) => <tr key={row.type}><td className="capitalize">{row.type}</td><td className="num">{row.n}</td></tr>)}</tbody>
            </table>
          </div>
          <p className="pad-note">The quotes stay on the voice desk. A complaint is not printed on the public profile.</p>
        </PortalSection>
      ) : null}
    </>
  );
}

export default function ProfilePage() {
  return <Suspense><Profile /></Suspense>;
}

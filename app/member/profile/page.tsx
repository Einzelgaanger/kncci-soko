"use client";

import { Suspense, type ReactNode } from "react";
import { useSearchParams } from "next/navigation";
import { StatusChip, Tabs } from "@/components/chrome";
import { Glyph } from "@/components/glyphs";
import { CountyPanel, PageHeader, StatCard } from "@/components/portal";
import { countyOf } from "@/lib/hearing";
import { placePath, stageLabel, verifiedDocs, monthlyKg } from "@/lib/read";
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
        <div className="prop-grid wide" style={{ marginTop: "0.75rem" }}>
          <Field label="Record" className="mono">{member.id}</Field>
          <Field label="Contact">{member.contact}</Field>
          <Field label="Sector" className="capitalize">{member.sector}</Field>
          <Field label="Published">{member.published ? "Yes" : "No"}{member.held ? " · held" : ""}</Field>
        </div>
      ) : null}
      {tab === "place" ? (
        <div style={{ marginTop: "0.75rem" }}>
          <CountyPanel
            path={placePath(member.placeId, state.gazetteer)}
            peers={state.members.filter((item) => item.published && !item.held && item.id !== member.id && countyOf(item.placeId, state.gazetteer) === countyOf(member.placeId, state.gazetteer)).length}
            note={<p className="mt-2 text-sm mono">Place id {member.placeId}</p>}
          />
        </div>
      ) : null}
      {tab === "products" ? (
        <div className="table-wrap" style={{ marginTop: "0.75rem" }}>
          <table className="obj-table">
            <thead><tr><th>Product</th><th>kg / month</th><th>Minimum</th><th>Season</th></tr></thead>
            <tbody>
              {member.products.map((product) => (
                <tr key={product.id}><td>{product.name}</td><td className="num">{product.monthlyVolume?.toLocaleString("en-GB")} {product.unit}</td><td className="num">{product.minQty ?? "—"}</td><td className="mono">{product.seasonMonths.join(", ")}</td></tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : null}
      {tab === "licences" ? (
        <ul className="mt-4 space-y-3">
          {member.documents.map((document) => (
            <li key={document.type} className="flex flex-wrap items-center justify-between gap-3 border-b border-line py-2">
              <span>{document.type}</span>
              <StatusChip status={document.status} />
              {document.returnedReason ? <span className="text-sm">Returned: {document.returnedReason}</span> : null}
              {document.status === "verified" || document.status === "expired" ? (
                <span className="text-sm text-muted">Recorded by the Chamber.{document.expiry ? ` Valid to ${document.expiry}.` : ""}</span>
              ) : (
                <select
                  className="find"
                  value={statuses.includes(document.status) ? document.status : "not_started"}
                  onChange={(event) => {
                    const next = event.target.value as DocStatus;
                    setDocument(member.id, document.type, next, next === "submitted" ? "scan.pdf" : undefined);
                  }}
                >
                  {statuses.map((status) => <option key={status} value={status}>{status.replaceAll("_", " ")}</option>)}
                </select>
              )}
              {document.status !== "verified" && document.status !== "expired" ? (
                <input type="file" aria-label={`Scan for ${document.type}`} onChange={(event) => {
                  const file = event.target.files?.[0];
                  if (file) setDocument(member.id, document.type, "submitted", file.name);
                }} />
              ) : null}
            </li>
          ))}
        </ul>
      ) : null}
      {tab === "markets" ? (
        <div className="prop-grid" style={{ marginTop: "0.75rem" }}>
          <Field label="Target markets">{member.targetMarkets.join(", ") || "—"}</Field>
          <Field label="Export experience">{member.exportExperience.join(", ") || "None on file"}</Field>
        </div>
      ) : null}
      {tab === "investment" ? (
        <div className="prop-grid wide" style={{ marginTop: "0.75rem" }}>
          {member.seekingInvestment ? (
            <>
              <Field label="Instrument">{member.seekingInvestment.instrument}</Field>
              <Field label="Band">{member.seekingInvestment.band}</Field>
              <Field label="Stage">{member.seekingInvestment.stage}</Field>
              <Field label="Use of funds">{member.seekingInvestment.useOfFunds}</Field>
            </>
          ) : <Field label="Raising">Not raising</Field>}
        </div>
      ) : null}
      {tab === "voice" ? (
        <div className="table-wrap" style={{ marginTop: "0.75rem" }}>
          <table className="obj-table">
            <thead><tr><th>Kind</th><th>Sections</th></tr></thead>
            <tbody>{byType.map((row) => <tr key={row.type}><td className="capitalize">{row.type}</td><td className="num">{row.n}</td></tr>)}</tbody>
          </table>
          <p className="pad-note">The quotes stay on the voice desk. A complaint is not printed on the public profile.</p>
        </div>
      ) : null}
    </>
  );
}

export default function ProfilePage() {
  return <Suspense><Profile /></Suspense>;
}

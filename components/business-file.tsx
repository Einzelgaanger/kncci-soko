"use client";

import { StatusChip } from "@/components/chrome";
import { CountyPanel, PortalSection, ScoreParts } from "@/components/portal";
import { contactOpen, eventPhase, partyLabel, projectState } from "@/lib/access";
import { countyOf } from "@/lib/hearing";
import { gated, scoreBusiness } from "@/lib/match";
import { MONTH_NAMES, displayEventName, marketName, monthlyKg, placePath, verifiedDocs } from "@/lib/read";
import { countyRisk, logisticsFlags } from "@/lib/risk";
import { useSoko } from "@/lib/store";
import type { Counterparty, Requirement } from "@/lib/types";

function logisticsNote(issue: string) {
  if (issue === "refrigeration") return "cold chain";
  return issue.replaceAll("_", " ");
}

function previewPartyViewer(counterpartyId: string, userId: string, partyType: Counterparty["type"]) {
  return { kind: "party" as const, userId, counterpartyId, partyType };
}

function contactUnlocked(memberId: string, state: ReturnType<typeof useSoko>["state"], user: ReturnType<typeof useSoko>["user"]) {
  if (user?.counterpartyId) {
    return state.introRequests.some(
      (intro) => intro.counterpartyId === user.counterpartyId && intro.memberIds.includes(memberId) && contactOpen(intro, memberId),
    );
  }
  if (user?.memberId) {
    return state.introRequests.some((intro) => intro.memberIds.includes(memberId) && contactOpen(intro, memberId));
  }
  return false;
}

export function BusinessFilePreview({
  memberId,
  mode,
  requirement: requirementProp,
  frameTitle,
}: {
  memberId: string;
  mode: "public" | "buyer" | "after";
  requirement?: Requirement;
  frameTitle?: string;
}) {
  const { state, user } = useSoko();
  const self = state.members.find((item) => item.id === memberId);
  if (!self || (!self.published && user?.memberId !== memberId)) {
    return <p className="pad-note">That business is not on the public marketplace.</p>;
  }

  const topAsk =
    requirementProp ??
    state.requirements.find((item) => item.status === "active" && item.productFamily === self.sector) ??
    state.requirements.find((item) => item.status === "active");

  let member = self;
  let party: Counterparty | undefined;
  if (mode === "public") {
    const projected = projectState(state, { kind: "public" });
    member = projected.members.find((item) => item.id === memberId) ?? self;
    member = { ...member, contact: "" };
  } else {
    const buyer =
      (topAsk ? state.counterparties.find((item) => item.id === topAsk.counterpartyId && item.type === "buyer") : undefined) ??
      state.counterparties.find((item) => item.type === "buyer");
    if (buyer) {
      party = buyer;
      const projected = projectState(
        state,
        previewPartyViewer(buyer.id, user?.id ?? "preview", buyer.type),
      );
      member = projected.members.find((item) => item.id === memberId) ?? { ...self, contact: "" };
    } else {
      member = { ...self, contact: "" };
    }
  }

  const showContact = mode === "after" && contactUnlocked(memberId, state, user);
  const contactLine = showContact ? (state.members.find((item) => item.id === memberId)?.contact ?? "") : "";
  const fit = mode !== "public" && topAsk ? scoreBusiness(self, topAsk) : null;
  const countyId = countyOf(member.placeId, state.gazetteer);
  const peers = state.members.filter(
    (item) => item.published && !item.held && item.id !== memberId && countyOf(item.placeId, state.gazetteer) === countyId,
  ).length;
  const stands = state.stands.filter((stand) => stand.memberId === memberId);
  const countyLogistics =
    mode === "public"
      ? undefined
      : logisticsFlags([], countyRisk(state.sections, state.gazetteer, state.members).cells).find((row) => row.county === countyId);

  return (
    <div className="file-preview-frame mt-3 rounded border border-[color-mix(in_srgb,var(--forest)_18%,transparent)] bg-white/60 p-4">
      {frameTitle ? <p className="font-bold">{frameTitle}</p> : null}
      <div className="prop-grid wide mt-3">
        <div className="prop"><span>Name</span><strong>{member.name}</strong></div>
        <div className="prop"><span>Sector</span><strong className="capitalize">{member.sector}</strong></div>
        <div className="prop"><span>Volume</span><strong>{monthlyKg(member).toLocaleString("en-GB")} kg / month</strong></div>
        <div className="prop"><span>Documents</span><strong>{verifiedDocs(member)} verified of {member.documents.length}</strong></div>
        <div className="prop">
          <span>Contact</span>
          <strong
            className={showContact ? "rounded px-1" : undefined}
            style={showContact ? { background: "color-mix(in srgb, #D3F36B 45%, transparent)" } : undefined}
          >
            {showContact && contactLine ? contactLine : "With the Chamber until introduction"}
          </strong>
        </div>
      </div>

      <PortalSection title="Offer" desc="What buyers read on the public file.">
        <div className="table-wrap">
          <table className="obj-table">
            <thead><tr><th>Product</th><th>Per month</th><th>Minimum order</th><th>Season</th></tr></thead>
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

      <PortalSection title="Documents" desc="Status only on the marketplace. Files stay with the Chamber.">
        {member.documents.map((document) => (
          <div key={document.type} className="desk-row">
            <span>{document.type}{document.expiry ? <span className="text-sm text-muted"> · expires {document.expiry}</span> : null}</span>
            <StatusChip status={document.status} />
          </div>
        ))}
        {member.documents.length === 0 ? <p className="pad-note">No documents on file.</p> : null}
      </PortalSection>

      <PortalSection title="Place">
        <CountyPanel
          path={placePath(member.placeId, state.gazetteer)}
          peers={peers}
          note={
            countyLogistics?.issues.length ? (
              <p className="mt-2 text-sm text-muted">
                Chamber note: {countyLogistics.issues.map((issue) => logisticsNote(issue)).join(", ")}
              </p>
            ) : null
          }
        />
        {mode !== "public" ? (
          <p className="text-sm text-muted">Markets on file: {member.targetMarkets.map(marketName).join(", ") || "—"}</p>
        ) : null}
      </PortalSection>

      <PortalSection title="Events" desc="Past engagements do not print hall detail on the public file.">
        {stands.map((stand) => {
          const event = state.events.find((item) => item.id === stand.eventId);
          const past = event && eventPhase(event.dates) === "past";
          return (
            <div key={stand.eventId} className="desk-row">
              <span>{event ? displayEventName(event.name) : stand.eventId}</span>
              <span className="text-sm text-muted">{past ? "Past engagement" : `Hall ${stand.hall}${stand.stand ? ` · booth ${stand.stand}` : ""}`}</span>
            </div>
          );
        })}
        {stands.length === 0 ? <p className="pad-note">No stand on file.</p> : null}
      </PortalSection>

      {mode === "buyer" || mode === "after" ? (
        <PortalSection
          title="Fit"
          desc={
            topAsk && party
              ? `${partyLabel(party, topAsk.productFamily)} · ${topAsk.monthlyVolume.toLocaleString("en-GB")} ${topAsk.unit} a month`
              : "No live ask in your family. This is what a buyer sees without a requirement."
          }
        >
          {fit && topAsk && fit.score > 0 ? (
            <div>
              <ScoreParts parts={fit.parts} score={fit.score} />
              <ul className="demand-fit__reasons">{fit.reasons.map((reason) => <li key={reason}>{reason}</li>)}</ul>
              {gated(self) ? (
                <p className="mt-3 rounded bg-[#fff8e0] px-2 py-2 text-sm text-[#8a6a00]">Export introduction closed on this file.</p>
              ) : null}
            </div>
          ) : (
            <p className="text-sm text-muted">Different product family or no scored ask.</p>
          )}
          {mode === "buyer" ? (
            <p className="pad-note border-t border-line">Phone and email open after the Chamber introduces you. Voice is never shown to buyers.</p>
          ) : null}
          {mode === "after" ? (
            <p className="pad-note border-t border-line">What stays private: voice, consent, and your other introductions.</p>
          ) : null}
        </PortalSection>
      ) : null}

      {mode === "public" ? (
        <p className="mt-3 text-sm text-muted">Hidden from the public: contact, voice, score and buyer names.</p>
      ) : null}
    </div>
  );
}
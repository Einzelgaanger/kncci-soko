"use client";

import { StatusChip } from "@/components/chrome";
import { CountyPanel, PortalSection, ScoreParts } from "@/components/portal";
import { contactOpen, eventPhase, partyLabel, projectState } from "@/lib/access";
import { countyOf } from "@/lib/hearing";
import { gated, scoreBusiness } from "@/lib/match";
import { monthlyKg, placePath, verifiedDocs } from "@/lib/read";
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
            <thead><tr><th>Product</th><th>kg / month</th><th>Minimum</th><th>Season</th></tr></thead>
            <tbody>
              {member.products.map((product) => (
                <tr key={product.id}>
                  <td>{product.name}</td>
                  <td className="num">{product.monthlyVolume?.toLocaleString("en-GB") ?? "—"} {product.unit}</td>
                  <td className="num">{product.minQty ?? "—"}</td>
                  <td className="mono">{product.seasonMonths.join(", ") || "—"}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </PortalSection>

      <PortalSection title="Documents" desc="Status only on the marketplace. Files stay with the Chamber.">
        <ul className="mt-1 space-y-2">
          {member.documents.map((document) => (
            <li key={document.type} className="flex flex-wrap justify-between gap-2 border-b border-line py-2 text-sm">
              <span>{document.type}{document.expiry ? ` · expires ${document.expiry}` : ""}</span>
              <StatusChip status={document.status} />
            </li>
          ))}
        </ul>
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
          <p className="mt-2 text-sm text-muted">Markets on file: {member.targetMarkets.join(", ") || "—"}</p>
        ) : null}
      </PortalSection>

      <PortalSection title="Events" desc="Past engagements do not print hall detail on the public file.">
        <ul className="directory max-w-2xl">
          {stands.map((stand) => {
            const event = state.events.find((item) => item.id === stand.eventId);
            const past = event && eventPhase(event.dates) === "past";
            return (
              <li key={stand.eventId} className="directory-row">
                <span className="directory-main">
                  <span className="biz-name">{event?.name ?? stand.eventId}</span>
                  <span className="mt-0.5 block text-sm text-muted">
                    {past ? "A past engagement" : `Hall ${stand.hall}${stand.stand ? ` · booth ${stand.stand}` : ""}`}
                  </span>
                </span>
              </li>
            );
          })}
          {stands.length === 0 ? <li className="text-sm text-muted">No stand on file.</li> : null}
        </ul>
      </PortalSection>

      {mode === "buyer" || mode === "after" ? (
        <PortalSection
          title="Fit"
          desc={
            topAsk && party
              ? `${partyLabel(party, topAsk.productFamily)} · ${topAsk.monthlyVolume.toLocaleString("en-GB")} ${topAsk.unit}`
              : "No live ask in your family. This is what a buyer sees without a requirement."
          }
        >
          {fit && topAsk && fit.score > 0 ? (
            <>
              <p className="text-2xl font-bold tabular-nums">{fit.score}</p>
              <ScoreParts parts={fit.parts} score={fit.score} />
              <ul className="mt-2 list-disc pl-5 text-sm">{fit.reasons.map((reason) => <li key={reason}>{reason}</li>)}</ul>
              {gated(self) ? (
                <p className="mt-3 bg-[#fff8e0] px-2 py-2 text-sm text-[#8a6a00]">Export introduction closed on this file.</p>
              ) : null}
            </>
          ) : (
            <p className="text-sm text-muted">Different product family or no scored ask.</p>
          )}
          {mode === "buyer" ? (
            <ul className="mt-3 space-y-1 text-sm text-muted">
              <li>Phone and email: opens after the Chamber introduces you</li>
              <li>Voice: never shown to buyers</li>
            </ul>
          ) : null}
          {mode === "after" ? (
            <ul className="mt-3 space-y-1 text-sm">
              <li>What stays private: voice, consent, your other introductions</li>
            </ul>
          ) : null}
        </PortalSection>
      ) : null}

      {mode === "public" ? (
        <p className="mt-3 text-sm text-muted">Hidden from the public: contact · voice · score · buyer names</p>
      ) : null}
    </div>
  );
}
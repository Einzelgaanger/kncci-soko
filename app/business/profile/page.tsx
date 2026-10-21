"use client";

import { PageIntro, Panel, fieldClass } from "@/components/ui";
import { ReadinessBlock } from "@/components/records";
import { MARKETS } from "@/lib/types";
import type { CertStatus, DocStatus } from "@/lib/types";
import { useSoko } from "@/lib/store";

export default function ProfilePage() {
  const { sessionBusiness, updatePatch, setCertification, setDocument } = useSoko();

  return (
    <div>
      <PageIntro
        kicker="Profile & readiness"
        title="What a buyer is allowed to know."
        lede="Change a certificate or a document and the readiness score moves at once. In a live system, KNCCI would confirm the file before the status became verified."
      />
      <div className="grid gap-4 lg:grid-cols-5">
        <div className="space-y-4 lg:col-span-3">
          <Panel>
            <label className="text-sm font-medium">
              Summary buyers see
              <textarea
                className={`${fieldClass} mt-2`}
                rows={5}
                value={sessionBusiness.summary}
                onChange={(event) => updatePatch({ summary: event.target.value })}
              />
            </label>
          </Panel>
          <Panel>
            <h2 className="font-display text-2xl">Target markets</h2>
            <div className="mt-3 flex flex-wrap gap-2">
              {MARKETS.map((market) => {
                const on = sessionBusiness.targetMarkets.includes(market);
                return (
                  <button
                    key={market}
                    type="button"
                    onClick={() => {
                      const next = on
                        ? sessionBusiness.targetMarkets.filter((item) => item !== market)
                        : [...sessionBusiness.targetMarkets, market];
                      updatePatch({ targetMarkets: next });
                    }}
                    className={`rounded-full px-3 py-1 text-sm ${on ? "bg-pine text-cream" : "border border-line bg-white"}`}
                  >
                    {market}
                  </button>
                );
              })}
            </div>
          </Panel>
          <Panel>
            <h2 className="font-display text-2xl">Certifications</h2>
            <ul className="mt-3 space-y-3">
              {sessionBusiness.certifications.map((item) => (
                <li key={item.name} className="grid gap-2 border-b border-line pb-3 last:border-0 sm:grid-cols-[1fr_11rem]">
                  <div>
                    <p className="font-medium">{item.name}</p>
                    <p className="text-sm text-muted">{item.note}</p>
                  </div>
                  <select
                    className={fieldClass}
                    value={item.status}
                    onChange={(event) => setCertification(item.name, event.target.value as CertStatus)}
                  >
                    <option value="active">Active</option>
                    <option value="in-progress">In progress</option>
                    <option value="not-started">Not started</option>
                  </select>
                </li>
              ))}
            </ul>
          </Panel>
          <Panel>
            <h2 className="font-display text-2xl">Documents</h2>
            <p className="mt-1 text-sm text-muted">Status only. The file itself is not sitting in an open folder.</p>
            <ul className="mt-3 space-y-3">
              {sessionBusiness.documents.map((item) => (
                <li key={item.name} className="grid gap-2 sm:grid-cols-[1fr_11rem] sm:items-center">
                  <span className="text-sm">{item.name}</span>
                  <select
                    className={fieldClass}
                    value={item.status}
                    onChange={(event) => setDocument(item.name, event.target.value as DocStatus)}
                  >
                    <option value="verified">Verified</option>
                    <option value="submitted">Submitted</option>
                    <option value="missing">Missing</option>
                  </select>
                </li>
              ))}
            </ul>
            </Panel>
        </div>
        <Panel className="lg:col-span-2 h-fit lg:sticky lg:top-6">
          <ReadinessBlock business={sessionBusiness} />
        </Panel>
      </div>
    </div>
  );
}

"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { StatusChip } from "@/components/chrome";
import { EmptyShell, PageHeader, Pager, PortalSection, ScaleLine, StatCard } from "@/components/portal";
import { docMatrix, expiringWithin } from "@/lib/docs";
import { speakerName } from "@/lib/read";
import { useSoko } from "@/lib/store";

const QUEUE_PAGE = 15;

export default function VerificationPage() {
  const { state, user, resolveDisagreement, verifyDocument, returnDocument } = useSoko();
  const [queuePage, setQueuePage] = useState(1);

  const queue = useMemo(
    () =>
      state.members.flatMap((member) =>
        member.documents
          .filter((document) => document.status === "submitted" || document.status === "in_progress")
          .map((document) => ({ member, document })),
      ),
    [state.members],
  );
  const queueSlice = useMemo(() => {
    const start = (queuePage - 1) * QUEUE_PAGE;
    return { rows: queue.slice(start, start + QUEUE_PAGE), total: queue.length, page: queuePage, pageSize: QUEUE_PAGE };
  }, [queue, queuePage]);

  const published = state.members.filter((member) => member.published && !member.held);
  const matrix = useMemo(() => docMatrix(published, state.gazetteer, { by: "sector" }), [published, state.gazetteer]);
  const expiring = useMemo(() => expiringWithin(published, 90), [published]);
  const verifiedTotal = published.reduce(
    (sum, member) => sum + member.documents.filter((document) => document.status === "verified").length,
    0,
  );
  const submitted = published.reduce((sum, member) => sum + member.documents.filter((document) => document.status === "submitted").length, 0);
  const inProgress = published.reduce((sum, member) => sum + member.documents.filter((document) => document.status === "in_progress").length, 0);
  const open = state.disagreements.filter((row) => row.status === "open");

  return (
    <>
      <PageHeader title="Verification" subtitle="Document status across the published floor, and the places where a profile and a recording do not say the same thing." />
      <div className="portal-metrics">
        <StatCard label="Verified" value={verifiedTotal} context={`${published.length} published businesses`} tone="lime" />
        <StatCard label="Submitted" value={submitted} context={`${queue.length} waiting on the Chamber`} tone="gold" />
        <StatCard label="In progress" value={inProgress} context={`${expiring.length} verified expiring within 90 days`} />
        <StatCard label="Open disagreements" value={open.length} context={`${state.disagreements.filter((row) => row.status === "confirmed").length} confirmed`} tone="red" />
      </div>
      <PortalSection title="Waiting on the Chamber" desc="A member can submit a document. Only this desk can mark it verified.">
        {queue.length === 0 ? (
          <EmptyShell
            structure={<p className="text-sm text-muted">Verify queue · submitted and in progress</p>}
            next={
              <>
                When a member uploads, it appears here.{" "}
                <Link className="underline" href="/kncci/members">
                  Open the registry
                </Link>{" "}
                to see document chips on each file.
              </>
            }
            context={`${verifiedTotal} documents already verified on published files.`}
          />
        ) : null}
        <ScaleLine showing={`${queueSlice.rows.length} items`} total={queueSlice.total} />
        {queueSlice.rows.map(({ member, document }) => (
          <article key={`${member.id}-${document.type}`} className="desk-row">
            <span>
              <strong>
                <Link href={`/kncci/members/${member.id}`}>{member.name}</Link> · {document.type}
              </strong>
              {document.fileName ? <span className="stat-detail">{document.fileName}</span> : null}
            </span>
            <span className="flex flex-wrap items-center gap-2">
              <StatusChip status={document.status} />
              <button className="btn-pill btn-pill--sm" type="button" onClick={() => verifyDocument(member.id, document.type)}>
                Verify
              </button>
              <button
                className="btn-pill btn-pill--ghost btn-pill--sm"
                type="button"
                onClick={() => returnDocument(member.id, document.type, "Return this for a clearer scan.")}
              >
                Return
              </button>
            </span>
          </article>
        ))}
        <Pager page={queueSlice.page} pageSize={queueSlice.pageSize} total={queueSlice.total} onPage={setQueuePage} />
      </PortalSection>
      {expiring.length > 0 ? (
        <PortalSection title="Expiring within 90 days" desc="Verified documents only.">
          <div className="table-wrap">
            <table className="obj-table">
              <thead>
                <tr>
                  <th>Business</th>
                  <th>Document</th>
                  <th>Expiry</th>
                </tr>
              </thead>
              <tbody>
                {expiring.slice(0, 20).map((row) => (
                  <tr key={`${row.memberId}-${row.type}`}>
                    <td>
                      <Link href={`/kncci/members/${row.memberId}`}>{state.members.find((m) => m.id === row.memberId)?.name ?? row.memberId}</Link>
                    </td>
                    <td>{row.type}</td>
                    <td className="mono">{row.expiry}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </PortalSection>
      ) : null}
      <PortalSection title="Sector by document" desc="Each cell counts files in that status for published businesses in the sector.">
        <div className="table-wrap">
          <table className="obj-table">
            <thead>
              <tr>
                <th>Sector</th>
                {matrix.cols.map((col) => (
                  <th key={col}>{col}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {matrix.rows.map((row) => (
                <tr key={row}>
                  <td className="capitalize">{row}</td>
                  {matrix.cols.map((col) => {
                    const cell = matrix.cell(row, col);
                    return (
                      <td key={col} className="text-sm">
                        {cell.total === 0 ? (
                          "—"
                        ) : (
                          <>
                            <span className="tabular-nums">{cell.verified}</span> verified · <span className="tabular-nums">{cell.submitted + cell.in_progress}</span> waiting
                          </>
                        )}
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </PortalSection>
      <PortalSection title="Profile against speech" desc="Confirming the speech writes the identity the member chose. It does not edit the quote.">
        {state.disagreements.map((row) => {
          const section = state.sections.find((item) => item.id === row.sectionId);
          const member = state.members.find((item) => item.id === row.memberId);
          return (
            <article key={row.id} className="evidence">
              <div className="flex flex-wrap items-start justify-between gap-2">
                <p className="font-semibold">
                  <Link href={`/kncci/members/${row.memberId}`}>{member?.name ?? row.memberId}</Link>: the form says {row.profileValue}, the speech says {row.speechValue}
                </p>
                <StatusChip status={row.status} />
              </div>
              <p className="meta">
                {row.id} · {row.kind} · section {row.sectionId}
              </p>
              {section ? (
                <>
                  <p className="italic">“{section.quoteEn}”</p>
                  <p className="meta">
                    {speakerName(section.speakerId, state.sections, state.members, state.gazetteer, user)} · confidence {section.confidence} · {section.start}s–{section.end}s
                  </p>
                </>
              ) : null}
              {row.status === "open" ? (
                <div className="mt-2 flex gap-2">
                  <button className="btn-pill btn-pill--sm" onClick={() => resolveDisagreement(row.id, "speech")}>
                    Use the speech
                  </button>
                  <button className="btn-pill btn-pill--ghost btn-pill--sm" onClick={() => resolveDisagreement(row.id, "profile")}>
                    Keep the form
                  </button>
                </div>
              ) : null}
            </article>
          );
        })}
      </PortalSection>
    </>
  );
}
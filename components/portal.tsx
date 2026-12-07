import type { ReactNode } from "react";
import Link from "next/link";
import { Glyph } from "@/components/glyphs";

export function PageHeader({ title, subtitle, actions }: { title: string; subtitle?: string; actions?: ReactNode }) {
  return (
    <header className="page-hero">
      <span className="page-hero__mark" aria-hidden><Glyph name={title} /></span>
      <div className="page-hero__copy">
        <h1>{title}</h1>
        {subtitle ? <p>{subtitle}</p> : null}
      </div>
      {actions ? <div className="page-hero__actions">{actions}</div> : null}
    </header>
  );
}

export function StatCard({
  label,
  value,
  detail,
  context,
  tone = "lime",
  href,
}: {
  label: string;
  value: ReactNode;
  detail?: string;
  /** Comparison, denominator, age or change. Prefer this over bare numbers. */
  context?: string;
  tone?: "lime" | "gold" | "forest" | "red";
  href?: string;
}) {
  const line = context ?? detail;
  const body = (
    <>
      <span className="stat-label"><Glyph name={label} />{label}</span>
      <span className="stat-value tabular-nums">{value}</span>
      {line ? <span className="stat-detail">{line}</span> : null}
    </>
  );
  if (href) {
    return (
      <a className={`stat-card tone-${tone}`} href={href}>
        {body}
      </a>
    );
  }
  return <div className={`stat-card tone-${tone}`}>{body}</div>;
}

export function ScoreParts({ parts, score }: { parts: { family: { earned: number; max: number }; certificates: { earned: number; max: number }; volume: { earned: number; max: number }; membership: { earned: number; max: number }; stage: { earned: number; max: number }; season: { earned: number; max: number } }; score: number }) {
  const slots = [parts.family, parts.certificates, parts.volume, parts.membership, parts.stage, parts.season];
  return (
    <div className="score-parts">
      <div className="score-parts__bar" aria-hidden>
        {slots.map((slot, index) => (
          <span key={index} style={{ flex: slot.max }}>
            <span style={{ width: `${slot.max ? Math.round((slot.earned / slot.max) * 100) : 0}%` }} />
          </span>
        ))}
      </div>
      <span className="mono">{score} of 100</span>
    </div>
  );
}

export function WaitingOn({ label, mine }: { label: string; mine?: boolean }) {
  return <span className={mine ? "chip chip-amber" : "chip chip-ink"}>{label}</span>;
}

export function RuleCard({
  title,
  rules,
  href,
  action,
}: {
  title: string;
  rules: { label: string; met: boolean; detail: string }[];
  href?: string;
  action?: string;
}) {
  return (
    <article className="evidence rule-card">
      <p className="rule-card__title">{title}</p>
      <ul className="rule-card__rules">
        {rules.map((rule) => (
          <li key={rule.label}>
            <span className={rule.met ? "rule-mark is-met" : "rule-mark"}>{rule.met ? "Met" : "Open"}</span>
            <span className="rule-label">{rule.label}</span>
            <span className="rule-detail">{rule.detail}</span>
          </li>
        ))}
      </ul>
      {href ? (
        <Link className="rule-card__action" href={href}>
          {action ?? "Open"}
        </Link>
      ) : null}
    </article>
  );
}

export function ConfirmSheet({ title, body, confirm, onConfirm, onCancel }: { title: string; body: string; confirm: string; onConfirm: () => void; onCancel?: () => void }) {
  return (
    <div className="portal-callout">
      <p className="font-bold">{title}</p>
      <p>{body}</p>
      <div className="mt-2 flex gap-2">
        <button className="btn-pill btn-pill--sm" type="button" onClick={onConfirm}>{confirm}</button>
        {onCancel ? <button className="btn-pill btn-pill--ghost btn-pill--sm" type="button" onClick={onCancel}>Cancel</button> : null}
      </div>
    </div>
  );
}

export function PortalSection({ title, desc, children }: { title: string; desc?: string; children: ReactNode }) {
  return (
    <section className="portal-section">
      <header className="portal-section__head">
        <div>
          <h2 className="portal-section__title"><Glyph name={title} />{title}</h2>
          {desc ? <p className="portal-section__desc">{desc}</p> : null}
        </div>
      </header>
      {children}
    </section>
  );
}

/** Loading skeleton that keeps the page shape. */
export function DeskSkeleton({ title = "Opening this desk…", cards = 4, rows = 8 }: { title?: string; cards?: number; rows?: number }) {
  return (
    <div className="desk-skeleton" aria-busy="true" aria-label={title}>
      <div className="portal-metrics">
        {Array.from({ length: cards }).map((_, i) => (
          <div key={i} className="stat-card tone-forest">
            <span className="stat-label">—</span>
            <span className="stat-value">—</span>
            <span className="stat-detail">—</span>
          </div>
        ))}
      </div>
      <div className="portal-section mt-6">
        <header className="portal-section__head"><h2 className="portal-section__title">{title}</h2></header>
        <div className="space-y-2">
          {Array.from({ length: rows }).map((_, i) => (
            <div key={i} className="h-8 rounded bg-[color-mix(in_srgb,var(--forest)_8%,transparent)]" />
          ))}
        </div>
      </div>
    </div>
  );
}

/**
 * Empty state that keeps the tool's shape.
 * structure = real component at zero; next = who acts; context = one live non-zero number.
 */
export function EmptyShell({
  structure,
  next,
  context,
  closest,
}: {
  structure: ReactNode;
  next: ReactNode;
  context: ReactNode;
  closest?: ReactNode;
}) {
  return (
    <div className="empty-shell">
      <div className="empty-shell__structure" aria-hidden={false}>{structure}</div>
      <p className="empty-shell__next mt-3 text-sm">{next}</p>
      <p className="empty-shell__context mt-1 text-sm text-muted">{context}</p>
      {closest ? <p className="mt-1 text-sm">{closest}</p> : null}
    </div>
  );
}

export function ErrorState({ when, onRetry }: { when?: string; onRetry?: () => void }) {
  return (
    <div className="portal-callout" role="alert">
      <p className="font-bold">Counts could not be read just now.</p>
      <p>{when ? `Showing the counts from ${when}.` : "Counts unavailable."}</p>
      {onRetry ? (
        <button className="btn-pill btn-pill--sm mt-2" type="button" onClick={onRetry}>Retry</button>
      ) : null}
    </div>
  );
}

export function ScaleLine({ showing, total, filters }: { showing: string; total: number; filters?: string }) {
  return (
    <p className="scale-line text-sm text-muted tabular-nums">
      Showing {showing} of {total.toLocaleString("en-GB")}
      {filters ? ` · ${filters}` : ""}
    </p>
  );
}

export function Pager({
  page,
  pageSize,
  total,
  onPage,
}: {
  page: number;
  pageSize: number;
  total: number;
  onPage: (page: number) => void;
}) {
  const pages = Math.max(1, Math.ceil(total / pageSize));
  if (pages <= 1) return null;
  return (
    <div className="pager mt-3 flex flex-wrap items-center gap-2 text-sm">
      <button className="btn-pill btn-pill--ghost btn-pill--sm" type="button" disabled={page <= 1} onClick={() => onPage(page - 1)}>Previous</button>
      <span className="tabular-nums">Page {page} of {pages}</span>
      <button className="btn-pill btn-pill--ghost btn-pill--sm" type="button" disabled={page >= pages} onClick={() => onPage(page + 1)}>Next</button>
    </div>
  );
}

export function FilterBar({ children }: { children: ReactNode }) {
  return <div className="filter-bar flex flex-wrap items-end gap-3">{children}</div>;
}

export function ShareBar({ label, pct, detail }: { label: string; pct: number; detail?: string }) {
  return (
    <div className="py-2">
      <div className="flex items-baseline justify-between gap-3 text-sm">
        <span>{label}</span>
        <span className="font-display text-xl tabular-nums">{Math.min(100, Math.max(0, Math.round(pct)))}%</span>
      </div>
      <span className="meter-track mt-1" aria-hidden>
        <span className="meter-fill" style={{ width: `${Math.min(100, Math.max(0, pct))}%`, background: "#1A2420" }} />
      </span>
      {detail ? <p className="mt-1 text-sm text-muted">{detail}</p> : null}
    </div>
  );
}

export function Funnel({
  segments,
}: {
  segments: { id: string; label: string; count: number; medianDays?: number; overdue?: number }[];
}) {
  const peak = Math.max(1, ...segments.map((s) => s.count));
  return (
    <div className="funnel space-y-2">
      {segments.map((seg) => (
        <div key={seg.id} className="funnel-row">
          <div className="flex justify-between gap-3 text-sm">
            <span>{seg.label}</span>
            <span className="tabular-nums">
              {seg.count}
              {seg.medianDays != null ? ` · median ${seg.medianDays}d` : ""}
              {seg.overdue ? <span className="text-[color:var(--gold,#F0C419)]"> · {seg.overdue} overdue</span> : null}
            </span>
          </div>
          <span className="meter-track mt-1" aria-hidden>
            <span className="meter-fill" style={{ width: `${Math.round((seg.count / peak) * 100)}%`, background: seg.overdue ? "#F0C419" : "#0E1F1A" }} />
          </span>
        </div>
      ))}
    </div>
  );
}

export function CountyPanel({
  path,
  peers,
  map,
  note,
}: {
  path: string;
  peers?: number;
  map?: ReactNode;
  note?: ReactNode;
}) {
  return (
    <div className="county-panel grid gap-4 lg:grid-cols-[1fr_14rem]">
      <div>
        <p className="font-bold">{path}</p>
        {peers != null ? <p className="mt-1 text-sm text-muted">{peers} published peers in this county.</p> : null}
        {note}
      </div>
      {map}
    </div>
  );
}

export function NextActor({ href, children }: { href: string; children: ReactNode }) {
  return <Link className="underline" href={href}>{children}</Link>;
}

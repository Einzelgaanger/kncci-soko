import type { ReactNode } from "react";

export function PageHeader({ title, subtitle, actions }: { title: string; subtitle?: string; actions?: ReactNode }) {
  return (
    <header className="page-hero">
      <span className="page-hero__tick" aria-hidden />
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
  tone = "lime",
  href,
}: {
  label: string;
  value: ReactNode;
  detail?: string;
  tone?: "lime" | "gold" | "forest" | "red";
  href?: string;
}) {
  const body = (
    <>
      <span className="stat-label">{label}</span>
      <span className="stat-value">{value}</span>
      {detail ? <span className="stat-detail">{detail}</span> : null}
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

export function PortalSection({ title, desc, children }: { title: string; desc?: string; children: ReactNode }) {
  return (
    <section className="portal-section">
      <header className="portal-section__head">
        <div>
          <h2 className="portal-section__title">{title}</h2>
          {desc ? <p className="portal-section__desc">{desc}</p> : null}
        </div>
      </header>
      {children}
    </section>
  );
}

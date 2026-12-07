"use client";

import { ISSUE_HUE } from "@/components/chrome";
import type { AtlasRow, IssueCell } from "@/lib/atlas";
import { MARKET_NAMES } from "@/lib/read";
import { bandFor, formatShare, type RiskBand } from "@/lib/risk";

function pretty(value: string) {
  const text = value.replaceAll("_", " ");
  return text.charAt(0).toUpperCase() + text.slice(1);
}

const BAND_TINT: Partial<Record<RiskBand, string>> = {
  place: "rgba(240,196,25,0.35)",
  elevated: "rgba(63,111,85,0.22)",
  mild: "rgba(141,179,154,0.28)",
  watch: "rgba(197,217,203,0.35)",
};

export function Matrix({
  title,
  note,
  rows,
  onCell,
  bands = false,
  kind = "place",
}: {
  title?: string;
  note?: string;
  rows: AtlasRow[];
  onCell: (row: AtlasRow, cell: IssueCell) => void;
  bands?: boolean;
  kind?: "place" | "industry";
}) {
  const issues = rows[0]?.cells.map((cell) => cell.issue) ?? [];
  if (!rows.length) {
    return (
      <section className="mt-6">
        {title ? <h2 className="text-base font-bold">{title}</h2> : null}
        <p className="mt-1 text-sm text-muted">No speakers in this slice yet.</p>
      </section>
    );
  }
  const headed = !!(title || note);
  return (
    <section className={headed ? "mt-6" : "mt-3 first:mt-0"}>
      {title ? <h2 className="text-base font-bold">{title}</h2> : null}
      {note ? <p className="mt-1 max-w-2xl text-sm text-muted">{note}</p> : null}
      <div className={headed ? "matrix-scroll mt-3" : "matrix-scroll"}>
        <table className="matrix">
          <thead>
            <tr>
              <th>Slice</th>
              {issues.map((issue) => (
                <th key={issue} className="capitalize">{pretty(issue)}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => (
              <tr key={row.id}>
                <th>
                  <span className="row-name">{MARKET_NAMES[row.label] ?? pretty(row.label)}</span>
                  <span className="row-n">{row.speakerIds.length} {row.speakerIds.length === 1 ? "speaker" : "speakers"}</span>
                </th>
                {row.cells.map((cell) => {
                  const spread = (cell as IssueCell & { industries?: string[] }).industries?.length ?? (cell.n > 0 ? 1 : 0);
                  const band = bands ? bandFor({ n: cell.n, N: cell.N, spread }, kind).band : null;
                  const share = formatShare(cell.n, cell.N);
                  return (
                    <td key={cell.issue} style={band ? { background: BAND_TINT[band] } : undefined}>
                      <button className="cell-btn" data-hot={cell.n > 0} onClick={() => onCell(row, cell)}>
                        <span className={cell.n ? "cell-n" : "cell-n is-zero"}>{cell.n}</span>
                        <span className="cell-d">of {cell.N}</span>
                        {!share.smallBase && share.pct != null ? <span className="cell-d">{share.pct}%</span> : null}
                        <span className="cell-bar" style={{ width: `${Math.round(cell.share * 100)}%`, background: ISSUE_HUE[cell.issue] ?? "#1A2420" }} />
                      </button>
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}

export function MeterRow({
  label,
  share,
  detail,
  color,
  onClick,
}: {
  label: string;
  share: number;
  detail: string;
  color?: string;
  onClick?: () => void;
}) {
  const body = (
    <>
      <span className="capitalize">{label}</span>
      <span className="meter-track" aria-hidden>
        <span className="meter-fill" style={{ width: `${Math.round(share * 100)}%`, background: color ?? "#1A2420" }} />
      </span>
      <span className="meter-n tabular-nums">{detail}</span>
    </>
  );
  if (onClick) {
    return (
      <button className="meter" type="button" onClick={onClick}>
        {body}
      </button>
    );
  }
  return <div className="meter">{body}</div>;
}

export function CorpusStrip({
  speakers,
  sections,
  byType,
}: {
  speakers: number;
  sections: number;
  byType: { type: string; sections: number; speakers: number }[];
}) {
  return (
    <div className="corpus-strip">
      <p className="text-sm">
        <span className="tabular-nums font-bold">{speakers}</span> speakers heard ·{" "}
        <span className="tabular-nums font-bold">{sections}</span> sections
        {byType.map((row) => (
          <span key={row.type}> · {row.type} {row.sections}</span>
        ))}
        . A complaint counts once per speaker.
      </p>
      <div className="type-strip mt-2" aria-label="Section types">
        {byType.map((row) => (
          <div key={row.type} style={{ flexGrow: Math.max(row.sections, 0.35) }}>
            <span className="type-n">{row.sections}</span>
            <span className="type-l">{row.type}</span>
            <span className="type-s">{row.speakers} speakers</span>
          </div>
        ))}
      </div>
    </div>
  );
}

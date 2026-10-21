import Link from "next/link";
import type { ButtonHTMLAttributes, ReactNode } from "react";

export function Wordmark({ light = false, href = "/" }: { light?: boolean; href?: string }) {
  return (
    <Link href={href} className="inline-flex items-baseline gap-2">
      <span className={`text-[11px] font-medium tracking-[0.22em] ${light ? "text-brasssoft" : "text-brassink"}`}>
        KNCCI
      </span>
      <span className={`font-display text-[1.7rem] leading-none italic ${light ? "text-cream" : "text-ink"}`}>
        Soko
      </span>
    </Link>
  );
}

export function Kicker({ children }: { children: ReactNode }) {
  return <p className="text-[11px] font-medium uppercase tracking-[0.18em] text-brassink">{children}</p>;
}

export function Panel({ children, className = "" }: { children: ReactNode; className?: string }) {
  return (
    <section className={`rounded-3xl border border-line bg-paper p-5 shadow-[0_1px_0_rgba(22,36,28,0.04)] ${className}`}>
      {children}
    </section>
  );
}

const tones = {
  primary: "bg-pine text-cream hover:bg-pine2",
  ghost: "border border-line bg-white/70 text-ink hover:border-ink",
  brass: "bg-brasssoft text-brassink hover:bg-[#ead9b4]",
  clay: "bg-clay text-white hover:bg-[#7a332c]",
};

export function Button({
  tone = "primary",
  className = "",
  ...props
}: ButtonHTMLAttributes<HTMLButtonElement> & { tone?: keyof typeof tones }) {
  return (
    <button
      className={`inline-flex items-center justify-center gap-2 rounded-full px-4 py-2 text-sm font-medium transition disabled:cursor-not-allowed disabled:opacity-40 ${tones[tone]} ${className}`}
      {...props}
    />
  );
}

export function TextLink({ href, children }: { href: string; children: ReactNode }) {
  return (
    <Link href={href} className="text-sm font-medium text-canopy underline decoration-canopy/30 underline-offset-4">
      {children}
    </Link>
  );
}

const pillTones = {
  neutral: "bg-white text-ink border-line",
  good: "bg-moss text-pine border-transparent",
  brass: "bg-brasssoft text-brassink border-transparent",
  clay: "bg-claysoft text-clay border-transparent",
  pine: "bg-pine text-cream border-transparent",
};

export function Pill({ children, tone = "neutral" }: { children: ReactNode; tone?: keyof typeof pillTones }) {
  return (
    <span className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs ${pillTones[tone]}`}>
      {children}
    </span>
  );
}

export function ScoreRing({ value, caption }: { value: number; caption: string }) {
  const radius = 26;
  const circ = 2 * Math.PI * radius;
  const dash = (Math.max(0, Math.min(100, value)) / 100) * circ;
  return (
    <div className="flex items-center gap-3">
      <div className="relative h-16 w-16 shrink-0">
        <svg viewBox="0 0 64 64" className="h-16 w-16">
          <circle cx="32" cy="32" r={radius} stroke="#e2d8c8" strokeWidth="5" fill="none" />
          <circle
            cx="32"
            cy="32"
            r={radius}
            stroke="#1d6a44"
            strokeWidth="5"
            fill="none"
            strokeLinecap="round"
            strokeDasharray={`${dash} ${circ - dash}`}
            transform="rotate(-90 32 32)"
          />
        </svg>
        <div className="absolute inset-0 flex items-center justify-center font-display text-lg">{value}</div>
      </div>
      <div className="text-[11px] font-medium uppercase tracking-[0.14em] text-muted">{caption}</div>
    </div>
  );
}

export function Meter({
  value,
  max = 100,
  tone = "canopy",
}: {
  value: number;
  max?: number;
  tone?: "canopy" | "brass" | "clay";
}) {
  const width = Math.max(value > 0 ? 2 : 0, Math.min(100, (value / max) * 100));
  const color = tone === "brass" ? "bg-brass" : tone === "clay" ? "bg-clay" : "bg-canopy";
  return (
    <div className="h-2 rounded-full bg-[#efe7da]">
      <div className={`h-2 rounded-full ${color}`} style={{ width: `${width}%` }} />
    </div>
  );
}

export function PageIntro({ kicker, title, lede, action }: { kicker?: string; title: string; lede?: string; action?: ReactNode }) {
  return (
    <header className="mb-6 flex flex-wrap items-end justify-between gap-4">
      <div className="max-w-2xl">
        {kicker ? <Kicker>{kicker}</Kicker> : null}
        <h1 className="mt-1 font-display text-4xl leading-tight tracking-tight text-ink">{title}</h1>
        {lede ? <p className="mt-2 text-base leading-relaxed text-muted">{lede}</p> : null}
      </div>
      {action}
    </header>
  );
}

export const fieldClass =
  "w-full rounded-2xl border border-line bg-white px-3 py-2 text-sm text-ink outline-none focus:border-canopy";

export function Stat({ label, value, note }: { label: string; value: string; note?: string }) {
  return (
    <div className="rounded-3xl border border-line bg-paper px-4 py-4">
      <div className="text-[11px] font-medium uppercase tracking-[0.16em] text-muted">{label}</div>
      <div className="mt-1 font-display text-3xl tracking-tight">{value}</div>
      {note ? <p className="mt-1 text-sm text-muted">{note}</p> : null}
    </div>
  );
}

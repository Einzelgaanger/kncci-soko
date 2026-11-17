"use client";

import Link from "next/link";
import { useEffect, useState, type ReactNode } from "react";
import { SokoMark } from "@/components/mark";

const LINKS = [
  ["/#steps", "How it works"],
  ["/#who", "Who"],
  ["/directory", "Directory"],
  ["/contact", "Contact"],
];

export function SiteNav() {
  const [progress, setProgress] = useState(0);
  const [open, setOpen] = useState(false);
  useEffect(() => {
    const onScroll = () => setProgress(Math.min(1, window.scrollY / 180));
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);
  const ink = `color-mix(in srgb, #0e1f1a ${Math.round(progress * 100)}%, #f3faf5)`;
  return (
    <header
      className="mk-nav"
      style={{
        background: `rgba(255,255,255,${progress * 0.98})`,
        borderBottom: `1px solid rgba(227,231,224,${progress})`,
        boxShadow: progress > 0.08 ? `0 8px 28px rgba(14,31,26,${0.07 * progress})` : "none",
        backdropFilter: progress > 0.05 ? `blur(${12 * progress}px)` : "none",
      }}
    >
      <div className="mk-nav-inner">
        <Link href="/" className="mk-brand-link" style={{ color: ink }}>
          <SokoMark />
          <span>Soko</span>
        </Link>
        <nav className="mk-links" aria-label="Floor">
          {LINKS.map(([href, label]) => (
            <Link key={href} href={href} style={{ color: ink }} onClick={() => setOpen(false)}>
              {label}
            </Link>
          ))}
          <Link href="/signin" className="btn btn-lime">
            Sign in <span className="node" aria-hidden>→</span>
          </Link>
        </nav>
        <button className="mk-burger" style={{ color: ink }} aria-label={open ? "Close the menu" : "Open the menu"} aria-expanded={open} onClick={() => setOpen((value) => !value)}>
          <span />
          <span />
        </button>
      </div>
      {open ? (
        <div className="mk-sheet">
          {LINKS.map(([href, label]) => (
            <Link key={href} href={href} onClick={() => setOpen(false)}>
              {label}
            </Link>
          ))}
          <Link href="/signin" className="btn btn-lime" onClick={() => setOpen(false)}>
            Sign in <span className="node" aria-hidden>→</span>
          </Link>
        </div>
      ) : null}
    </header>
  );
}

export function SiteFooter() {
  return (
    <footer className="mk-footer">
      <div className="mk-footer-grid">
        <div>
          <SokoMark />
          <h2>Soko</h2>
          <p>The public floor of the Kenya National Chamber of Commerce and Industry. Published businesses, introductions made by the Chamber, and a hearing of what members said.</p>
        </div>
        <div>
          <h2>On this site</h2>
          <Link href="/#steps">How an introduction works</Link>
          <Link href="/#who">Who uses it</Link>
          <Link href="/directory">Published businesses</Link>
        </div>
        <div>
          <h2>Desks</h2>
          <Link href="/signin">Member desk</Link>
          <Link href="/signin">Buyer, investor, or partner</Link>
          <Link href="/signin">KNCCI officer</Link>
        </div>
        <div>
          <h2>The Chamber</h2>
          <Link href="/about">About KNCCI and Soko</Link>
          <Link href="/contact">National office</Link>
          <a href="https://www.kenyachamber.or.ke/" target="_blank" rel="noreferrer">kenyachamber.or.ke</a>
        </div>
      </div>
      <p className="honesty">Telkom Plaza–Orange House, 2nd Floor, Ralph Bunche Road, Nairobi · P.O. Box 47024-00100 · +254 20 392 7000 · info@kenyachamber.or.ke</p>
    </footer>
  );
}

export function PhotoHero({
  kicker,
  title,
  sub,
  short,
  children,
}: {
  kicker: string;
  title: ReactNode;
  sub: string;
  short?: boolean;
  children?: ReactNode;
}) {
  return (
    <section className={short ? "mk-hero mk-hero--short" : "mk-hero"}>
      <div className="mk-hero__media" style={{ backgroundImage: "url(/images/hero-floor.jpg)" }} aria-hidden />
      <div className="mk-hero__shade" aria-hidden />
      <div className="mk-hero__grain" aria-hidden />
      <div className="mk-hero__inner">
        <p className="mk-brand">{kicker}</p>
        <span className="mk-rule" />
        <h1>{title}</h1>
        <p className="mk-sub">{sub}</p>
        {children ? <div className="jump">{children}</div> : null}
      </div>
    </section>
  );
}

"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { MenuIcon, XIcon } from "lucide-react";
import { Glyph } from "@/components/glyphs";
import { SokoMark } from "@/components/mark";
import { ButtonWithIcon } from "@/components/ui/button-with-icon";
import { cn } from "@/lib/utils";

const LINKS = [
  ["/#steps", "How it works"],
  ["/#who", "Who"],
  ["/directory", "Directory"],
  ["/contact", "Contact"],
] as const;

/* Pages that open on the hero photo. The header floats over them, as in the original. */
const HERO_ROUTES = ["/", "/about", "/directory", "/contact"];

/*
 * The template's navbar and full-screen mobile menu, with the original's behaviour:
 * over a hero photo it starts transparent with light text and fades to white over
 * the first 180px of scroll. On pages without a hero it is solid white from the start.
 */
export function SiteNav() {
  const [open, setOpen] = useState(false);
  const pathname = usePathname();
  const overHero = HERO_ROUTES.includes(pathname);
  const [progress, setProgress] = useState(overHero ? 0 : 1);
  const closeRef = useRef<HTMLButtonElement>(null);
  const openRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!overHero) {
      setProgress(1);
      return;
    }
    const onScroll = () => setProgress(Math.min(1, window.scrollY / 180));
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, [overHero]);

  // The background fades smoothly; the text flips at the halfway point (with a short
  // colour transition) so it never sits grey-on-grey mid-fade.
  const ink = progress > 0.5 ? "#0e1f1a" : "#f3faf5";

  useEffect(() => {
    if (!open) return;
    closeRef.current?.focus();
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setOpen(false);
        openRef.current?.focus();
      }
    };
    document.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [open]);

  return (
    <>
      <nav
        aria-label="Floor"
        className={cn(
          "top-0 z-50 flex h-21 w-full items-center transition-[background-color,border-color,box-shadow] duration-500",
          overHero ? "fixed inset-x-0" : "sticky",
          progress < 0.5 && "on-dark",
        )}
        style={{
          backgroundColor: `rgba(255,255,255,${progress * 0.98})`,
          borderBottom: `1px solid rgba(227,231,224,${progress})`,
          boxShadow: progress > 0.08 ? `0 8px 28px rgba(14,31,26,${0.07 * progress})` : "none",
          backdropFilter: progress > 0.05 ? `blur(${12 * progress}px)` : "none",
        }}
      >
        {/* The original layout: brand at the left edge, links grouped on the right beside Sign in. */}
        <div className="mx-auto flex w-[min(1480px,calc(100%-24px))] items-center justify-between gap-4">
          <Link href="/" className="flex items-center gap-2.5 text-[1.35rem] font-bold tracking-tight transition-colors duration-300" style={{ color: ink }}>
            <SokoMark />
            <span>Soko</span>
          </Link>

          <div className="hidden items-center gap-1.5 md:flex">
            {LINKS.map(([href, label]) => (
              <Link
                key={href}
                href={href}
                aria-current={pathname === href ? "page" : undefined}
                style={{ color: ink }}
                className={cn(
                  "inline-flex items-center gap-1.5 rounded-full px-3.5 py-2 text-[15px] font-semibold underline-offset-8 transition-[color,opacity] duration-300 hover:opacity-70",
                  pathname === href && "underline decoration-lime-2 decoration-2",
                )}
              >
                <Glyph name={label} />
                {label}
              </Link>
            ))}
            <ButtonWithIcon href="/signin" className="ml-1.5">Sign in</ButtonWithIcon>
          </div>

          <button ref={openRef} type="button" onClick={() => setOpen(true)} aria-label="Open the menu" aria-expanded={open} aria-controls="site-menu" style={{ color: ink }} className="rounded-md p-2 transition active:scale-90 md:hidden">
            <MenuIcon className="size-6.5" />
          </button>
        </div>
      </nav>

      <div
        id="site-menu"
        role="dialog"
        aria-modal="true"
        aria-label="Menu"
        inert={!open}
        className={cn(
          "fixed inset-0 z-60 flex flex-col items-center justify-center gap-6 bg-white/85 text-lg font-medium backdrop-blur-2xl duration-300 md:hidden",
          // Visibility flips at once on open (so focus can land) and only after the slide on close.
          open ? "visible translate-x-0 transition-transform" : "invisible -translate-x-full transition-[transform,visibility]",
        )}
      >
        {LINKS.map(([href, label]) => (
          <Link key={href} href={href} className="inline-flex items-center gap-2 text-forest transition hover:text-leaf" onClick={() => setOpen(false)}>
            <Glyph name={label} />
            {label}
          </Link>
        ))}
        <ButtonWithIcon href="/signin" onClick={() => setOpen(false)}>Sign in</ButtonWithIcon>
        <button ref={closeRef} type="button" onClick={() => { setOpen(false); openRef.current?.focus(); }} aria-label="Close the menu" className="btn-pill rounded-md p-2">
          <XIcon />
        </button>
      </div>
    </>
  );
}

/* The template's footer: logo column, link columns, and a bottom bar. */
export function SiteFooter() {
  const columns = [
    {
      title: "On this site",
      links: [
        { href: "/#steps", label: "How an introduction works" },
        { href: "/#who", label: "Who uses it" },
        { href: "/directory", label: "Published businesses" },
      ],
    },
    {
      title: "Desks",
      links: [
        { href: "/signin", label: "Member desk" },
        { href: "/signin", label: "Buyer, investor, or partner" },
        { href: "/signin", label: "KNCCI officer" },
      ],
    },
    {
      title: "The Chamber",
      links: [
        { href: "/about", label: "About KNCCI and Soko" },
        { href: "/contact", label: "National office" },
        { href: "https://www.kenyachamber.or.ke/", label: "kenyachamber.or.ke", external: true },
      ],
    },
  ];
  return (
    <footer className="mt-32 px-4 text-[13px] text-sage md:px-16 lg:px-24">
      <div className="flex flex-wrap items-start gap-10 md:justify-between md:gap-[60px]">
        <div className="max-w-80">
          <Link href="/" className="inline-flex items-center gap-2.5 text-forest" aria-label="Soko home">
            <SokoMark />
          </Link>
          <h2 className="mt-4 text-base font-semibold text-forest">Soko</h2>
          <p className="mt-2 text-sm leading-relaxed">The public floor of the Kenya National Chamber of Commerce and Industry. Published businesses, introductions made by the Chamber, and a hearing of what members said.</p>
        </div>
        {columns.map((column) => (
          <div key={column.title} className="max-w-80">
            <h2 className="text-sm font-semibold text-forest">{column.title}</h2>
            <ul className="mt-5 space-y-2">
              {column.links.map((link) => (
                <li key={link.label}>
                  {"external" in link && link.external ? (
                    <a href={link.href} target="_blank" rel="noreferrer" className="transition hover:text-leaf">{link.label}</a>
                  ) : (
                    <Link href={link.href} className="transition hover:text-leaf">{link.label}</Link>
                  )}
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
      <div className="mt-12 flex flex-col items-center gap-2 border-t border-gray-200 py-7 text-center md:flex-row md:justify-between md:text-left">
        <p>Telkom Plaza–Orange House, 2nd Floor, Ralph Bunche Road, Nairobi · P.O. Box 47024-00100 · +254 20 392 7000 · info@kenyachamber.or.ke</p>
      </div>
    </footer>
  );
}

/*
 * The original photo hero (hero-floor.jpg, full-bleed, shaded, slow zoom),
 * with the copy anchored bottom-left as in the original, lined up with the navbar logo.
 */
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
  // Top padding clears the 84px header with room to spare; heights are minimums so long titles grow the hero.
  return (
    <section className={cn("photo-hero on-dark flex items-end pt-36 pb-[clamp(48px,9vh,88px)]", short ? "min-h-[480px] md:min-h-[min(72vh,660px)]" : "min-h-svh")}>
      <div className="photo-hero__media" style={{ backgroundImage: "url(/images/hero-floor.jpg)" }} aria-hidden />
      <div className="photo-hero__shade" aria-hidden />
      <div className="photo-hero__grain" aria-hidden />
      <div className="relative z-10 mx-auto w-[min(1480px,calc(100%-48px))]">
        <p className="hero-kicker">{kicker}</p>
        <span className="hero-rule" aria-hidden />
        <h1 className={cn("gradient-light font-semibold tracking-tight", short ? "max-w-[20ch] text-4xl/[1.08] md:text-5xl/[1.08]" : "max-w-[16ch] text-5xl/[1.05] md:text-7xl/[1.05]")}>
          {title}
        </h1>
        <p className={cn("mt-[18px] max-w-[48ch] text-white/80", short ? "md:text-base" : "md:text-lg")}>{sub}</p>
        {children ? <div className="mt-7 flex flex-wrap items-center gap-3.5">{children}</div> : null}
      </div>
    </section>
  );
}

/* The template's centred section title, with an eyebrow label above it. */
export function SectionTitle({
  label,
  title,
  lead,
  as: Tag = "h2",
  tone = "light",
}: {
  label: string;
  title: ReactNode;
  lead?: string;
  as?: "h2" | "h3";
  tone?: "light" | "dark";
}) {
  const dark = tone === "dark";
  return (
    <div className="flex flex-col items-center text-center">
      <p className={cn("eyebrow", dark && "text-lime")}>{label}</p>
      <Tag className={cn("mt-3 max-w-3xl text-3xl font-semibold md:text-[40px]/tight", dark ? "text-mist" : "gradient-ink")}>{title}</Tag>
      {lead ? <p className={cn("mt-4 max-w-2xl md:text-base", dark ? "text-mist/70" : "text-sage")}>{lead}</p> : null}
    </div>
  );
}

/* The template's blurred colour fields, recoloured to lime and gold. */
export function Glow({ className }: { className?: string }) {
  return (
    <div aria-hidden className={cn("pointer-events-none absolute inset-0 -z-10 overflow-hidden", className)}>
      <div className="absolute -top-24 -left-24 h-[400px] w-[540px] rounded-full bg-[#f4fbd0] blur-[110px]" />
      <div className="absolute top-1/3 -right-32 h-[460px] w-[640px] rounded-full bg-[radial-gradient(closest-side,rgba(211,243,107,0.35),rgba(240,196,25,0.12),transparent)] blur-[90px]" />
    </div>
  );
}

import Link from "next/link";
import type { ReactNode } from "react";
import { ArrowUpRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

/*
 * The sign-in button: a pill whose arrow knob slides across and turns on hover or
 * keyboard focus. Used only for "Sign in" actions; every other action uses the
 * template's gradient pill (.btn-pill).
 * Padding is ps-5 / pe-16 so the label sits centred in the space beside the knob
 * (20px each side), and mirrors to ps-16 / pe-5 once the knob has moved.
 */
const TONES = {
  lime: {
    shell: "bg-lime hover:bg-lime-2",
    label: "text-forest",
    knob: "bg-forest text-lime",
  },
  dark: {
    shell: "bg-forest hover:bg-forest-2",
    label: "text-white",
    knob: "bg-lime text-forest",
  },
} as const;

type Props = {
  children: ReactNode;
  tone?: keyof typeof TONES;
  className?: string;
  onClick?: () => void;
} & ({ href: string; type?: never } | { href?: never; type: "submit" | "button" });

export function ButtonWithIcon({ href, type, children, tone = "lime", className, onClick }: Props) {
  const t = TONES[tone];
  const inner = (
    <>
      <span className={cn("relative z-10", t.label)}>{children}</span>
      <span
        aria-hidden
        className={cn(
          "absolute right-1 flex size-10 items-center justify-center rounded-full transition-all duration-500 motion-reduce:transition-none",
          "group-hover:right-[calc(100%-44px)] group-hover:rotate-45 group-focus-visible:right-[calc(100%-44px)] group-focus-visible:rotate-45",
          t.knob,
        )}
      >
        <ArrowUpRight size={16} />
      </span>
    </>
  );
  const classes = cn(
    "group relative h-12 w-fit cursor-pointer overflow-hidden rounded-full p-1 ps-5 pe-16 text-[15px] font-semibold no-underline transition-all duration-500",
    "hover:ps-16 hover:pe-5 focus-visible:ps-16 focus-visible:pe-5 motion-reduce:transition-none",
    t.shell,
    className,
  );
  if (href) {
    return (
      <Button asChild className={classes}>
        <Link href={href} onClick={onClick}>
          {inner}
        </Link>
      </Button>
    );
  }
  return (
    <Button type={type} className={classes} onClick={onClick}>
      {inner}
    </Button>
  );
}

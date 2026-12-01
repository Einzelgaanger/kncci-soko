import { CheckIcon } from "lucide-react";
import { cn } from "@/lib/utils";

export type Step = { title: string; label?: string; description?: string };

/*
 * A horizontal stepper that stacks vertically on narrow screens.
 * - Progress (desks): pass `current`. Done steps show a check, the current step
 *   is filled and haloed, later steps are muted; the connector fills as steps complete.
 * - Sequence (home page): pass `sequence`. Every step is filled and numbered and the
 *   connectors are solid. Nothing moves.
 */
export function Stepper({
  steps,
  current = 0,
  sequence = false,
  size = "lg",
  label = "Progress",
  tone = "light",
}: {
  steps: Step[];
  current?: number;
  sequence?: boolean;
  size?: "lg" | "sm";
  label?: string;
  /* "dark": the original forest band — lime discs, lime rail, light text. */
  tone?: "light" | "dark";
}) {
  const lg = size === "lg";
  const dark = tone === "dark";
  return (
    <ol aria-label={label} className={cn("flex flex-col md:flex-row", lg ? "gap-8 md:gap-0" : "gap-4 md:gap-0")}>
      {steps.map((step, index) => {
        const done = !sequence && index < current;
        const on = !sequence && index === current;
        const filled = sequence || done || on;
        const last = index === steps.length - 1;
        return (
          <li key={step.title} aria-current={on ? "step" : undefined} className="relative flex-1">
            {!last ? (
              /* Connector: vertical on mobile, horizontal from md up. */
              <span
                aria-hidden
                className={cn(
                  "absolute overflow-hidden rounded-full",
                  dark ? "bg-lime/20" : "bg-slate-200",
                  dark && lg
                    ? "top-7 bottom-[-2rem] left-[27px] w-0.5 md:top-[27px] md:right-[-50%] md:bottom-auto md:left-1/2 md:h-0.5 md:w-auto"
                    : lg
                    ? "top-13 bottom-[-1.5rem] left-[21px] w-0.5 md:top-[21px] md:right-[calc(-50%+30px)] md:bottom-auto md:left-[calc(50%+30px)] md:h-0.5 md:w-auto"
                    : "top-10 bottom-[-0.75rem] left-[15px] w-0.5 md:top-[15px] md:right-[calc(-50%+22px)] md:bottom-auto md:left-[calc(50%+22px)] md:h-0.5 md:w-auto",
                )}
              >
                <span
                  className={cn(
                    "absolute inset-0 origin-top bg-linear-to-b md:origin-left md:bg-linear-to-r",
                    dark ? "from-lime to-lime/40" : "from-leaf to-lime-2",
                    !sequence && "transition-transform duration-700 ease-out",
                    sequence || done ? "scale-100" : "scale-y-0 md:scale-x-0 md:scale-y-100",
                  )}
                />
              </span>
            ) : null}
            <div className="flex gap-4 md:flex-col md:items-center md:gap-0">
              <span
                className={cn(
                  "relative z-10 flex shrink-0 items-center justify-center rounded-full font-semibold tabular-nums",
                  lg ? "size-11 text-sm" : "size-8 text-xs",
                  !sequence && "transition-all duration-500",
                  dark
                    ? "bg-lime text-forest ring-8 ring-forest"
                    : filled
                      ? "bg-linear-to-r from-forest to-leaf text-white"
                      : "bg-white text-sage ring-1 ring-slate-200",
                  on && "ring-4 ring-lime/50",
                  sequence && !dark && "shadow-[0_8px_20px_-8px_rgba(14,31,26,0.55)]",
                  dark && lg && "size-14 text-base font-bold",
                )}
              >
                {done ? <CheckIcon className={lg ? "size-5" : "size-4"} strokeWidth={2.75} aria-hidden /> : (step.label ?? index + 1)}
              </span>
              <span className={cn("block md:mt-4 md:text-center", lg ? "md:px-3" : "md:px-1")}>
                {done ? <span className="sr-only">Completed: </span> : null}
                <span className={cn("block font-semibold", lg ? "text-lg" : "text-sm", dark ? "text-mist" : filled ? "text-forest" : "text-sage")}>{step.title}</span>
                {step.description ? (
                  <span className={cn("mt-1.5 block", lg ? "text-[15px] leading-relaxed" : "text-xs", dark ? "text-mist/70" : sequence || on ? "text-slate-700" : "text-sage")}>{step.description}</span>
                ) : null}
              </span>
            </div>
          </li>
        );
      })}
    </ol>
  );
}

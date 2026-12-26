"use client";

import { Progress as Base } from "@base-ui/react/progress";
import { cn } from "@/registry/lib/cn";

export type ProgressProps = {
  label: string;
  /** From 0 to `max`. `null` when it can't be known. */
  value: number | null;
  max?: number;
  /** What stands beside the label. A percentage unless you say otherwise. */
  formatValue?: (value: number, max: number) => string;
  /** Keeps the label for screen readers only. */
  hideLabel?: boolean;
  className?: string;
};

/** How much of a task is done. */
export function Progress({
  label,
  value,
  max = 100,
  formatValue = (current, most) => `${most > 0 ? Math.round((current / most) * 100) : 0}%`,
  hideLabel = false,
  className,
}: ProgressProps) {
  const text = value === null ? "Working" : formatValue(value, max);
  return (
    <Base.Root value={value} max={max > 0 ? max : 1} getAriaValueText={() => text} className={cn("flex w-full min-w-0 flex-col gap-2 text-sm text-cr-ink", className)}>
      <div className={hideLabel ? "sr-only" : "flex items-baseline justify-between gap-4"}>
        <Base.Label className="min-w-0 font-semibold wrap-anywhere">{label}</Base.Label>
        <span aria-hidden className="shrink-0 tabular-nums text-cr-muted">{text}</span>
      </div>
      <Base.Track className="h-2 w-full overflow-hidden rounded-full bg-cr-line forced-colors:border">
        <Base.Indicator className="rounded-full bg-cr-primary data-indeterminate:h-full data-indeterminate:w-full data-indeterminate:animate-pulse motion-reduce:animate-none forced-colors:bg-[Highlight]" />
      </Base.Track>
    </Base.Root>
  );
}

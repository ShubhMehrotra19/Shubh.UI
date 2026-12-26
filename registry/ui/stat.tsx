import type { ReactNode } from "react";
import { cn } from "@/registry/lib/cn";
import { Icon } from "@/registry/lib/icons";

export type StatProps = {
  label: string;
  value: ReactNode;
  /** How it moved, with its sign: "+12%". */
  change?: string;
  direction?: "up" | "down";
  /** What it is compared with: "since last month". */
  detail?: string;
  className?: string;
};

/** One number that matters. Put several in a `<dl>`. */
export function Stat({ label, value, change, direction, detail, className }: StatProps) {
  return (
    <div className={cn("min-w-0 text-sm wrap-anywhere text-cr-ink", className)}>
      <dt className="text-cr-muted">{label}</dt>
      <dd className="mt-1 text-3xl leading-tight font-semibold tracking-tight tabular-nums">{value}</dd>
      {(change || detail) && (
        <dd className="mt-1 flex flex-wrap items-center gap-x-1.5 text-cr-muted">
          {change && (
            <span className="inline-flex items-center gap-1 font-semibold text-cr-ink">
              {direction && <Icon name="up" className={cn("size-3.5", direction === "down" && "rotate-180")} />}
              {change}
            </span>
          )}
          {detail}
        </dd>
      )}
    </div>
  );
}

import type { ReactNode } from "react";
import { cn } from "@/registry/lib/cn";

/** Things that happened, in order. */
export function Timeline({ children, className, "aria-label": name }: { children: ReactNode; className?: string; "aria-label"?: string }) {
  return <ol aria-label={name} className={cn("min-w-0 text-sm text-cr-ink", className)}>{children}</ol>;
}

export type TimelineItemProps = {
  title: string;
  /** As people read it: "2 hours ago". */
  time?: string;
  /** The same moment for machines: `2026-12-27T14:00`. */
  dateTime?: string;
  /** Fills the marker, for the entry that matters most. */
  active?: boolean;
  children?: ReactNode;
};

export function TimelineItem({ title, time, dateTime, active = false, children }: TimelineItemProps) {
  return (
    <li className="relative flex gap-4 pb-7 last:pb-0 [&:last-child>span:first-child]:hidden">
      <span aria-hidden className="absolute top-5 bottom-0 left-[0.40625rem] w-px bg-cr-line rtl:right-[0.40625rem] rtl:left-auto" />
      <span aria-hidden className={cn("mt-1 size-3.5 shrink-0 rounded-full border-2", active ? "border-cr-primary bg-cr-primary" : "border-cr-control bg-cr-canvas")} />
      <div className="min-w-0 flex-1 wrap-anywhere">
        <div className="flex flex-wrap items-baseline justify-between gap-x-4">
          <p className="font-semibold">{title}</p>
          {time && <time dateTime={dateTime} className="text-xs text-cr-muted">{time}</time>}
        </div>
        {children && <div className="mt-1 leading-relaxed text-cr-muted">{children}</div>}
      </div>
    </li>
  );
}

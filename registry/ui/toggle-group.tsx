"use client";

import { Toggle as BaseToggle } from "@base-ui/react/toggle";
import { ToggleGroup as Base } from "@base-ui/react/toggle-group";
import type { ComponentProps } from "react";
import { cn } from "@/registry/lib/cn";

export type ToggleGroupProps = Omit<ComponentProps<typeof Base<string>>, "className" | "orientation"> & {
  className?: string;
};

/** Give it an `aria-label`. One toggle is on at a time, or several with `multiple`. The value is always a list. */
export function ToggleGroup({ className, ...props }: ToggleGroupProps) {
  return <Base<string> {...props} className={cn("flex w-fit max-w-full flex-wrap gap-1 rounded-cr border border-cr-line bg-cr-surface p-1", className)} />;
}

export type ToggleProps = Omit<ComponentProps<typeof BaseToggle>, "className"> & { className?: string };

/** A button that stays pressed. Works in a group or alone. With only an icon, give it an `aria-label`. */
export function Toggle({ className, ...props }: ToggleProps) {
  return (
    <BaseToggle
      {...props}
      className={cn(
        "cr-focus inline-flex h-8 min-w-8 cursor-pointer items-center justify-center gap-2 rounded-[calc(var(--radius-cr)*0.7)] px-3 text-sm font-medium whitespace-nowrap text-cr-muted hover:bg-cr-subtle hover:text-cr-ink data-disabled:cursor-not-allowed data-disabled:opacity-50 data-pressed:bg-cr-soft data-pressed:text-cr-on-soft pointer-coarse:h-11 pointer-coarse:min-w-11 forced-colors:data-pressed:forced-color-adjust-none forced-colors:data-pressed:bg-[Highlight] forced-colors:data-pressed:text-[HighlightText]",
        className
      )}
    />
  );
}

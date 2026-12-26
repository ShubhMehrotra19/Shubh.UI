import { Fragment, type ComponentProps } from "react";
import { cn } from "@/registry/lib/cn";

export type KbdProps = Omit<ComponentProps<"kbd">, "children"> & {
  /** In the order they are pressed: `["Ctrl", "K"]`. */
  keys: string[];
};

/** A keyboard shortcut. */
export function Kbd({ keys, className, ...props }: KbdProps) {
  return (
    <kbd {...props} className={cn("inline-flex items-center gap-1 align-middle font-sans text-xs font-medium text-cr-muted", className)}>
      {keys.map((key, index) => (
        <Fragment key={index}>
          {index > 0 && <span className="sr-only">+</span>}
          <kbd className="inline-grid h-6 min-w-6 place-items-center rounded-[calc(var(--radius-cr)*0.7)] border border-b-2 border-cr-line bg-cr-surface px-1.5 font-sans text-cr-ink">{key}</kbd>
        </Fragment>
      ))}
    </kbd>
  );
}

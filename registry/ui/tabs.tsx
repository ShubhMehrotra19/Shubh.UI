"use client";

import { Tabs as Base } from "@base-ui/react/tabs";
import type { ComponentProps } from "react";
import { cn } from "@/registry/lib/cn";

type Styled<T extends React.ElementType> = Omit<ComponentProps<T>, "className"> & {
  className?: string;
};

/** A row of tabs. There is no vertical layout. */
export function Tabs({ className, ...props }: Omit<Styled<typeof Base.Root>, "orientation">) {
  return <Base.Root {...props} className={cn("min-w-0", className)} />;
}

/** Give it an `aria-label`. Scrolls inside itself when the tabs don't fit. */
export function TabsList({ className, ...props }: Styled<typeof Base.List>) {
  return (
    <Base.List
      {...props}
      className={cn("flex gap-1 overflow-x-auto p-1 [scrollbar-width:none]", className)}
    />
  );
}

export function TabsTab({ className, ...props }: Styled<typeof Base.Tab>) {
  return (
    <Base.Tab
      {...props}
      className={cn(
        "cr-focus relative h-9 shrink-0 cursor-pointer rounded-cr px-3 text-sm font-medium whitespace-nowrap text-cr-muted after:absolute after:inset-x-3 after:bottom-0 after:h-0.5 after:scale-x-0 after:bg-cr-focus after:transition-transform forced-colors:after:bg-[Highlight] forced-colors:after:forced-color-adjust-none after:duration-200 hover:text-cr-ink data-active:text-cr-ink data-active:after:scale-x-100 data-disabled:cursor-not-allowed data-disabled:opacity-50 motion-reduce:after:transition-none pointer-coarse:h-11",
        className
      )}
    />
  );
}

export function TabsPanel({ className, ...props }: Styled<typeof Base.Panel>) {
  return <Base.Panel {...props} className={cn("cr-focus rounded-cr pt-4", className)} />;
}

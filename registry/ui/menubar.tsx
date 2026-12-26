"use client";

import { Menubar as Base } from "@base-ui/react/menubar";
import type { ComponentProps } from "react";
import { cn } from "@/registry/lib/cn";
import { MenuTrigger } from "@/registry/ui/menu";

/** Give it an `aria-label`. Put one `Menu` in it for each word on the bar. */
export function Menubar({ className, ...props }: Omit<ComponentProps<typeof Base>, "className" | "orientation"> & { className?: string }) {
  return <Base {...props} className={cn("flex w-fit max-w-full flex-wrap gap-0.5 rounded-cr border border-cr-line bg-cr-surface p-1", className)} />;
}

/** Use it in place of `MenuTrigger`. */
export function MenubarTrigger({ className, ...props }: Omit<ComponentProps<typeof MenuTrigger>, "className"> & { className?: string }) {
  return (
    <MenuTrigger
      {...props}
      className={cn(
        "cr-focus h-8 cursor-pointer rounded-[calc(var(--radius-cr)*0.7)] px-3 text-sm font-medium text-cr-ink hover:bg-cr-subtle data-disabled:cursor-not-allowed data-disabled:opacity-50 data-popup-open:bg-cr-soft data-popup-open:text-cr-on-soft pointer-coarse:h-11",
        className
      )}
    />
  );
}

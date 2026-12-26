"use client";

import { ContextMenu as Base } from "@base-ui/react/context-menu";
import type { ComponentProps, ReactNode } from "react";
import { cn } from "@/registry/lib/cn";
import { popup, type Container } from "@/registry/lib/popup";

export const ContextMenu = Base.Root;

/** The area that answers to a right click, or to a long press on a phone. */
export function ContextMenuTrigger({ className, ...props }: Omit<ComponentProps<typeof Base.Trigger>, "className"> & { className?: string }) {
  return <Base.Trigger {...props} className={cn("cr-focus rounded-cr select-none", className)} />;
}

/** Fill it with the items from `menu`: MenuItem, MenuLink, MenuGroup, MenuSub and MenuSeparator. */
export function ContextMenuContent({ children, className, container }: { children: ReactNode; className?: string; container?: Container }) {
  return (
    <Base.Portal container={container}>
      <Base.Positioner collisionPadding={8} className="z-50 outline-none">
        <Base.Popup className={cn(popup, "max-h-(--available-height) max-w-[min(20rem,var(--available-width))] min-w-44 overflow-y-auto p-1", className)}>
          {children}
        </Base.Popup>
      </Base.Positioner>
    </Base.Portal>
  );
}

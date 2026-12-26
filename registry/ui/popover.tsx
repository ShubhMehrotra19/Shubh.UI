"use client";

import { Popover as Base } from "@base-ui/react/popover";
import type { ReactNode } from "react";
import { cn } from "@/registry/lib/cn";
import { popup, type Container } from "@/registry/lib/popup";

export const Popover = Base.Root;
export const PopoverTrigger = Base.Trigger;
export const PopoverClose = Base.Close;

export type PopoverContentProps = {
  title: string;
  description?: string;
  children?: ReactNode;
  side?: "top" | "right" | "bottom" | "left";
  align?: "start" | "center" | "end";
  className?: string;
  container?: Container;
};

/** A small panel beside its button. The page behind it stays usable. */
export function PopoverContent({
  title,
  description,
  children,
  side = "bottom",
  align = "center",
  className,
  container,
}: PopoverContentProps) {
  return (
    <Base.Portal container={container}>
      <Base.Positioner side={side} align={align} sideOffset={6} collisionPadding={8} className="z-50 outline-none">
        <Base.Popup className={cn(popup, "max-h-(--available-height) w-72 overflow-y-auto p-4 text-sm wrap-anywhere", className)}>
          <Base.Title className="text-base font-semibold">{title}</Base.Title>
          {description && (
            <Base.Description className="mt-1 leading-relaxed text-cr-muted">{description}</Base.Description>
          )}
          {children}
        </Base.Popup>
      </Base.Positioner>
    </Base.Portal>
  );
}

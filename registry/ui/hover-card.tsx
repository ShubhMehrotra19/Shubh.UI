"use client";

import { PreviewCard as Base } from "@base-ui/react/preview-card";
import type { ComponentProps, ReactNode } from "react";
import { cn } from "@/registry/lib/cn";
import { popup, type Container } from "@/registry/lib/popup";

export const HoverCard = Base.Root;

/** A link. It must lead to a page that holds everything the card shows, since touch never opens the card. */
export function HoverCardTrigger({ className, ...props }: Omit<ComponentProps<typeof Base.Trigger>, "className" | "href"> & { href: string; className?: string }) {
  return <Base.Trigger {...props} className={cn("cr-focus rounded-cr font-medium text-cr-ink underline decoration-cr-control underline-offset-4 hover:decoration-current", className)} />;
}

export function HoverCardContent({
  children,
  side = "bottom",
  align = "center",
  className,
  container,
}: {
  children: ReactNode;
  side?: "top" | "right" | "bottom" | "left";
  align?: "start" | "center" | "end";
  className?: string;
  container?: Container;
}) {
  return (
    <Base.Portal container={container}>
      <Base.Positioner side={side} align={align} sideOffset={8} collisionPadding={8} className="z-50">
        <Base.Popup className={cn(popup, "w-72 p-4 text-sm wrap-anywhere", className)}>{children}</Base.Popup>
      </Base.Positioner>
    </Base.Portal>
  );
}

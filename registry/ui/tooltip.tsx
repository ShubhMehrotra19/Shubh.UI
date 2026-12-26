"use client";

import { Tooltip as Base } from "@base-ui/react/tooltip";
import { useId, type ReactElement } from "react";
import { cn } from "@/registry/lib/cn";
import { popup, type Container } from "@/registry/lib/popup";

export type TooltipProps = {
  /** A few extra words. Touch screens don't show them, so nothing vital goes here. */
  content: string;
  /** The one control it describes. */
  children: ReactElement<Record<string, unknown>>;
  side?: "top" | "right" | "bottom" | "left";
  container?: Container;
};

export function Tooltip({ content, children, side = "top", container }: TooltipProps) {
  const id = useId();
  return (
    <Base.Root>
      <Base.Trigger render={children} aria-describedby={id} />
      {/* Always present, so a screen reader reads it as soon as the control has focus. */}
      <span id={id} hidden>{content}</span>
      <Base.Portal container={container}>
        <Base.Positioner side={side} sideOffset={6} className="z-50">
          <Base.Popup
            aria-hidden
            className={cn(popup, "max-w-64 border-transparent bg-cr-ink px-2.5 py-1.5 text-xs font-medium wrap-anywhere text-cr-canvas")}
          >
            {content}
          </Base.Popup>
        </Base.Positioner>
      </Base.Portal>
    </Base.Root>
  );
}

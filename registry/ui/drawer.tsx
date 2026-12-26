"use client";

import { Drawer as Base } from "@base-ui/react/drawer";
import { createContext, useContext, type ComponentProps, type ReactNode } from "react";
import { cn } from "@/registry/lib/cn";
import { Icon } from "@/registry/lib/icons";
import type { Container } from "@/registry/lib/popup";
import { ScrollArea } from "@/registry/lib/scroll-area";

const sides = {
  right: {
    swipe: "right",
    place: "justify-end",
    panel:
      "h-full w-[calc(100%-3rem)] max-w-sm rounded-l-cr [transform:translateX(var(--drawer-swipe-movement-x))] data-ending-style:[transform:translateX(100%)] data-starting-style:[transform:translateX(100%)]",
  },
  left: {
    swipe: "left",
    place: "justify-start",
    panel:
      "h-full w-[calc(100%-3rem)] max-w-sm rounded-r-cr [transform:translateX(var(--drawer-swipe-movement-x))] data-ending-style:[transform:translateX(-100%)] data-starting-style:[transform:translateX(-100%)]",
  },
  bottom: {
    swipe: "down",
    place: "items-end",
    panel:
      "max-h-[85svh] w-full rounded-t-cr pb-[env(safe-area-inset-bottom)] [transform:translateY(var(--drawer-swipe-movement-y))] data-ending-style:[transform:translateY(100%)] data-starting-style:[transform:translateY(100%)]",
  },
} as const;

type Side = keyof typeof sides;
const SideContext = createContext<Side>("right");

export type DrawerProps = Omit<ComponentProps<typeof Base.Root>, "swipeDirection"> & {
  /** The edge it comes from. On touch screens, a swipe back to that edge closes it. */
  side?: Side;
};

export function Drawer({ side = "right", ...props }: DrawerProps) {
  return (
    <SideContext value={side}>
      <Base.Root {...props} swipeDirection={sides[side].swipe} />
    </SideContext>
  );
}

export const DrawerTrigger = Base.Trigger;
export const DrawerClose = Base.Close;

export type DrawerContentProps = {
  title: string;
  description?: string;
  children?: ReactNode;
  /** Buttons that stay in view at the bottom. */
  footer?: ReactNode;
  className?: string;
  container?: Container;
};

export function DrawerContent({ title, description, children, footer, className, container }: DrawerContentProps) {
  const side = sides[useContext(SideContext)];
  return (
    <Base.Portal container={container}>
      <Base.Backdrop className="fixed inset-0 z-50 bg-cr-veil opacity-[calc(1-var(--drawer-swipe-progress,0))] transition-opacity duration-300 data-ending-style:opacity-0 data-starting-style:opacity-0 data-swiping:duration-0 motion-reduce:transition-none" />
      <Base.Viewport className={cn("fixed inset-0 z-50 flex overflow-hidden", side.place)}>
        <Base.Popup
          className={cn(
            "flex flex-col bg-cr-surface wrap-anywhere text-cr-ink shadow-cr-float transition-transform duration-300 ease-[cubic-bezier(0.32,0.72,0,1)] outline-none data-swiping:duration-0 data-swiping:select-none motion-reduce:transition-none forced-colors:border",
            side.panel,
            className
          )}
        >
          <div className="flex items-start justify-between gap-4 p-6 pb-0">
            <Base.Title className="min-w-0 text-lg leading-snug font-semibold text-balance">{title}</Base.Title>
            <Base.Close
              aria-label="Close"
              className="cr-focus -mt-1.5 -mr-1.5 grid size-9 shrink-0 cursor-pointer place-items-center rounded-cr text-cr-muted hover:bg-cr-subtle hover:text-cr-ink pointer-coarse:size-11"
            >
              <Icon name="close" />
            </Base.Close>
          </div>
          <ScrollArea label={title} className="flex-1 overflow-x-hidden overscroll-contain p-6 pt-2">
            <Base.Content>
              {description && (
                <Base.Description className="text-sm leading-relaxed text-cr-muted">{description}</Base.Description>
              )}
              {children}
            </Base.Content>
          </ScrollArea>
          {footer && <div className="flex flex-wrap justify-end gap-3 border-t border-cr-line px-6 py-4">{footer}</div>}
        </Base.Popup>
      </Base.Viewport>
    </Base.Portal>
  );
}

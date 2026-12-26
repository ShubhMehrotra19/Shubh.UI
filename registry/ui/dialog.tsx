"use client";

import { Dialog as Base } from "@base-ui/react/dialog";
import type { ComponentProps, ReactNode } from "react";
import { cn } from "@/registry/lib/cn";
import { Icon } from "@/registry/lib/icons";
import type { Container } from "@/registry/lib/popup";
import { ScrollArea } from "@/registry/lib/scroll-area";

export const Dialog = Base.Root;
export const DialogTrigger = Base.Trigger;
export const DialogClose = Base.Close;

export type DialogContentProps = Omit<ComponentProps<typeof Base.Popup>, "className" | "title"> & {
  /** Say what is being asked, as a question where it is one. */
  title: string;
  description?: string;
  children?: ReactNode;
  className?: string;
  /** Where to draw it. Pass a part of the page that has its own `.dark` to match it. */
  container?: Container;
};

/** The window itself. Long content scrolls inside it, under a fixed title. */
export function DialogContent({
  title,
  description,
  children,
  className,
  container,
  ...props
}: DialogContentProps) {
  return (
    <Base.Portal container={container}>
      <Base.Backdrop className="fixed inset-0 z-50 bg-cr-veil transition-opacity duration-200 data-ending-style:opacity-0 data-starting-style:opacity-0 motion-reduce:transition-none" />
      <Base.Popup
        {...props}
        className={cn(
          "fixed inset-0 z-50 m-auto flex h-fit max-h-[calc(100svh-2rem)] w-[calc(100%-2rem)] max-w-md flex-col rounded-cr border border-transparent bg-cr-surface wrap-anywhere text-cr-ink shadow-cr-float transition duration-200 ease-out [transition-property:opacity,transform,translate] outline-none data-ending-style:translate-y-2 data-ending-style:opacity-0 data-starting-style:translate-y-2 data-starting-style:opacity-0 motion-reduce:transition-none",
          className
        )}
      >
        <div className="flex items-start justify-between gap-4 p-6 pb-0">
          <Base.Title className="min-w-0 text-lg leading-snug font-semibold text-balance">
            {title}
          </Base.Title>
          <Base.Close
            aria-label="Close"
            className="cr-focus -mt-1.5 -mr-1.5 grid size-9 shrink-0 cursor-pointer place-items-center rounded-cr text-cr-muted hover:bg-cr-subtle hover:text-cr-ink pointer-coarse:size-11"
          >
            <Icon name="close" />
          </Base.Close>
        </div>
        <ScrollArea label={title} className="overflow-x-hidden p-6 pt-2">
          {description && (
            <Base.Description className="text-sm leading-relaxed text-cr-muted">
              {description}
            </Base.Description>
          )}
          {children}
        </ScrollArea>
      </Base.Popup>
    </Base.Portal>
  );
}

"use client";

import { Dialog as Base } from "@base-ui/react/dialog";
import { useEffect, useRef, useState, type ComponentProps, type ReactNode } from "react";
import { cn } from "@/registry/lib/cn";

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
  container?: ComponentProps<typeof Base.Portal>["container"];
};

/** Scrolls when the content is tall, and can then be reached and read with the keyboard. */
function DialogBody({ label, children }: { label: string; children: ReactNode }) {
  const outer = useRef<HTMLDivElement>(null);
  const inner = useRef<HTMLDivElement>(null);
  const [scrolls, setScrolls] = useState(false);

  useEffect(() => {
    const [box, content] = [outer.current, inner.current];
    if (!box || !content || typeof ResizeObserver === "undefined") return;
    const observer = new ResizeObserver(() => setScrolls(box.scrollHeight > box.clientHeight));
    observer.observe(box);
    observer.observe(content);
    return () => observer.disconnect();
  }, []);

  return (
    <div
      ref={outer}
      {...(scrolls && { role: "region", "aria-label": label, tabIndex: 0 })}
      className="cr-focus min-h-0 overflow-y-auto rounded-cr p-6 pt-2 focus-visible:-outline-offset-2"
    >
      <div ref={inner}>{children}</div>
    </div>
  );
}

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
            <svg aria-hidden viewBox="0 0 16 16" className="size-4" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round">
              <path d="m4 4 8 8m0-8-8 8" />
            </svg>
          </Base.Close>
        </div>
        <DialogBody label={title}>
          {description && (
            <Base.Description className="text-sm leading-relaxed text-cr-muted">
              {description}
            </Base.Description>
          )}
          {children}
        </DialogBody>
      </Base.Popup>
    </Base.Portal>
  );
}

"use client";

import { AlertDialog as Base } from "@base-ui/react/alert-dialog";
import { useEffect, useRef, useState, type ReactElement, type ReactNode } from "react";
import type { Container } from "@/registry/lib/popup";
import { Button } from "@/registry/ui/button";

export type AlertDialogProps = {
  /** The button that opens it. Leave it out and use `open` to open it from code. */
  trigger?: ReactElement;
  /** Ask the question: "Delete this project?" */
  title: string;
  /** Say what will be lost, and whether it can come back. */
  description: string;
  /** Name the action, as in "Delete project". Never "Yes" or "OK". */
  confirmLabel: string;
  cancelLabel?: string;
  /** `danger` for anything that can't be undone. */
  tone?: "danger" | "neutral";
  /** May return a promise. The dialog then waits, and closes only if it succeeds. */
  onConfirm: () => void | PromiseLike<unknown>;
  /** Shown when the promise fails. */
  errorText?: string;
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
  children?: ReactNode;
  container?: Container;
};

/** Stops someone before a step they may regret. A press outside doesn't close it. */
export function AlertDialog({
  trigger,
  title,
  description,
  confirmLabel,
  cancelLabel = "Cancel",
  tone = "danger",
  onConfirm,
  errorText = "That didn't work. Try again.",
  open,
  onOpenChange,
  children,
  container,
}: AlertDialogProps) {
  const [own, setOwn] = useState(false);
  const [state, setState] = useState<"ready" | "busy" | "failed">("ready");

  const shown = open ?? own;
  /** Counts the times it has opened, so that late work can't touch a later one. */
  const [opening, setOpening] = useState({ shown, count: 0 });
  if (opening.shown !== shown) {
    setOpening({ shown, count: opening.count + 1 });
    setState("ready");
  }
  const latest = useRef(opening.count);
  useEffect(() => {
    latest.current = opening.count;
  }, [opening.count]);

  function change(next: boolean) {
    if (state === "busy") return;
    setState("ready");
    setOwn(next);
    onOpenChange?.(next);
  }

  async function confirm() {
    const mine = opening.count;
    const work = onConfirm();
    if (work && typeof work.then === "function") {
      setState("busy");
      try {
        await work;
      } catch {
        if (latest.current === mine) setState("failed");
        return;
      }
      if (latest.current !== mine) return;
    }
    setState("ready");
    setOwn(false);
    onOpenChange?.(false);
  }

  return (
    <Base.Root open={shown} onOpenChange={change}>
      {trigger && <Base.Trigger render={trigger} />}
      <Base.Portal container={container}>
        <Base.Backdrop className="fixed inset-0 z-50 bg-cr-veil transition-opacity duration-200 data-ending-style:opacity-0 data-starting-style:opacity-0 motion-reduce:transition-none" />
        <Base.Popup className="fixed inset-0 z-50 m-auto h-fit max-h-[calc(100svh-2rem)] w-[calc(100%-2rem)] max-w-md overflow-y-auto rounded-cr border border-transparent bg-cr-surface p-6 wrap-anywhere text-cr-ink shadow-cr-float transition duration-200 ease-out [transition-property:opacity,transform,translate] outline-none data-ending-style:translate-y-2 data-ending-style:opacity-0 data-starting-style:translate-y-2 data-starting-style:opacity-0 motion-reduce:transition-none">
          <Base.Title className="text-lg leading-snug font-semibold text-balance">{title}</Base.Title>
          <Base.Description className="mt-2 text-sm leading-relaxed text-cr-muted">{description}</Base.Description>
          {children}
          <p role="alert" className="text-sm font-medium text-cr-danger">{state === "failed" && <span className="mt-4 block">{errorText}</span>}</p>
          <div className="mt-6 flex flex-wrap justify-end gap-3">
            <Base.Close render={<Button variant="ghost" />} aria-disabled={state === "busy" || undefined}>{cancelLabel}</Base.Close>
            <Button variant={tone === "danger" ? "danger" : "primary"} busy={state === "busy"} onClick={confirm}>{confirmLabel}</Button>
          </div>
        </Base.Popup>
      </Base.Portal>
    </Base.Root>
  );
}

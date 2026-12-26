"use client";

import { Toast as Base } from "@base-ui/react/toast";
import { useEffect } from "react";
import { cn } from "@/registry/lib/cn";
import { Icon } from "@/registry/lib/icons";
import type { Container } from "@/registry/lib/popup";

type Tone = "neutral" | "success" | "danger";

export type ToastOptions = {
  title: string;
  description?: string;
  tone?: Tone;
  /** One way to act on it, such as Undo. The same action must exist somewhere else too. */
  action?: { label: string; onClick: () => void };
  /** Milliseconds on screen. It waits while the pointer or focus is on it. 0 keeps it until dismissed. */
  duration?: number;
};

const manager = Base.createToastManager<{ tone: Tone }>();
let count = 0;
let ready = false;
/** Messages sent before the Toaster is on the page, such as from an effect as it loads. */
const waiting = new Map<string, ToastOptions>();

/** Shows a short message from anywhere in the app. Needs one `<Toaster />` on the page. */
export function toast(options: ToastOptions) {
  const id = `crescent-${++count}`;
  if (ready) show(id, options);
  else waiting.set(id, options);
  return id;
}

function show(id: string, { title, description, tone = "neutral", action, duration = 6000 }: ToastOptions) {
  manager.add({
    id,
    title,
    description,
    timeout: duration,
    priority: tone === "danger" ? "high" : "low",
    data: { tone },
    actionProps: action && {
      children: action.label,
      onClick: () => {
        action.onClick();
        manager.close(id);
      },
    },
  });
}

/** Takes a message away early. */
export function dismissToast(id: string) {
  waiting.delete(id);
  manager.close(id);
}

/** Put this once, in the root layout. F6 moves the keyboard to the messages. */
export function Toaster({ container }: { container?: Container }) {
  useEffect(() => {
    ready = true;
    waiting.forEach((options, id) => show(id, options));
    waiting.clear();
    return () => {
      ready = false;
    };
  }, []);

  return (
    <Base.Provider toastManager={manager} limit={3}>
      <Base.Portal container={container}>
        <Base.Viewport className="fixed right-4 bottom-4 z-60 flex w-[calc(100%-2rem)] max-w-sm flex-col gap-2 outline-none">
          <Messages />
        </Base.Viewport>
      </Base.Portal>
    </Base.Provider>
  );
}

function Messages() {
  const { toasts } = Base.useToastManager<{ tone: Tone }>();
  return toasts.map((item) => {
    const tone = item.data?.tone ?? "neutral";
    return (
      <Base.Root
        key={item.id}
        toast={item}
        swipeDirection={["right", "down"]}
        className="cr-focus rounded-cr border border-cr-line bg-cr-surface text-cr-ink shadow-cr-float transition-[opacity,transform] duration-200 ease-out [transform:translate(var(--toast-swipe-movement-x,0px),var(--toast-swipe-movement-y,0px))] data-ending-style:opacity-0 data-limited:hidden data-starting-style:[transform:translateY(0.75rem)] data-starting-style:opacity-0 data-swiping:transition-none motion-reduce:transition-none"
      >
        <Base.Content className="flex items-start gap-3 p-3 pl-4 text-sm wrap-anywhere">
          {tone !== "neutral" && (
            <span
              className={cn(
                "mt-1.5 grid size-5 shrink-0 place-items-center rounded-full",
                tone === "success" ? "bg-cr-primary text-cr-on-primary" : "bg-cr-danger text-cr-on-danger"
              )}
            >
              <Icon name={tone === "success" ? "check" : "alert"} className="size-3" strokeWidth="2.5" />
            </span>
          )}
          <div className="min-w-0 flex-1 py-1.5">
            <Base.Title className="font-semibold" />
            <Base.Description className="mt-0.5 text-cr-muted" />
          </div>
          <Base.Action className="cr-focus h-8 shrink-0 cursor-pointer rounded-cr bg-cr-soft px-3 text-xs font-semibold text-cr-on-soft hover:bg-cr-soft-hover pointer-coarse:h-11" />
          <Base.Close
            aria-label="Dismiss"
            className="cr-focus grid size-8 shrink-0 cursor-pointer place-items-center rounded-cr text-cr-muted hover:bg-cr-subtle hover:text-cr-ink pointer-coarse:size-11"
          >
            <Icon name="close" />
          </Base.Close>
        </Base.Content>
      </Base.Root>
    );
  });
}

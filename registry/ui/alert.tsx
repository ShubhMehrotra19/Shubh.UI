import type { ReactNode } from "react";
import { cn } from "@/registry/lib/cn";
import { Icon } from "@/registry/lib/icons";

const tones = {
  info: { icon: "info", mark: "bg-cr-soft text-cr-on-soft" },
  success: { icon: "check", mark: "bg-cr-primary text-cr-on-primary" },
  warning: { icon: "alert", mark: "bg-cr-gold text-cr-on-gold" },
  danger: { icon: "alert", mark: "bg-cr-danger text-cr-on-danger" },
} as const;

export type AlertProps = {
  tone?: "info" | "success" | "warning" | "danger";
  /** Say what happened. The words carry the meaning, not the color. */
  title: string;
  /** What to do about it. */
  children?: ReactNode;
  /** One way to act on it. */
  action?: ReactNode;
  /** Adds a button to take it away. */
  onDismiss?: () => void;
  /** Read out at once when it appears after the page has loaded. */
  live?: boolean;
  className?: string;
};

/** A message that stays in the page, next to what it is about. */
export function Alert({ tone = "info", title, children, action, onDismiss, live = false, className }: AlertProps) {
  return (
    <div
      role={live ? (tone === "danger" ? "alert" : "status") : undefined}
      className={cn("flex w-full min-w-0 items-start gap-3 rounded-cr border border-cr-line bg-cr-surface p-4 text-sm wrap-anywhere text-cr-ink", className)}
    >
      <span className={cn("grid size-5 shrink-0 place-items-center rounded-full", tones[tone].mark)}>
        <Icon name={tones[tone].icon} className="size-3" strokeWidth="2.25" />
      </span>
      <div className="min-w-0 flex-1">
        <p className="font-semibold">{title}</p>
        {children && <div className="mt-1 leading-relaxed text-cr-muted">{children}</div>}
        {action && <div className="mt-3">{action}</div>}
      </div>
      {onDismiss && (
        <button
          type="button"
          aria-label="Dismiss"
          onClick={onDismiss}
          className="cr-focus -m-1.5 grid size-8 shrink-0 cursor-pointer place-items-center rounded-cr text-cr-muted hover:bg-cr-subtle hover:text-cr-ink pointer-coarse:size-11"
        >
          <Icon name="close" />
        </button>
      )}
    </div>
  );
}

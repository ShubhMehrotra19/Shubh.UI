"use client";

import type { ComponentProps, MouseEvent } from "react";
import { cn } from "@/registry/lib/cn";

const variants = {
  primary: "bg-cr-primary text-cr-on-primary hover:bg-cr-primary-hover",
  gold: "bg-cr-gold text-cr-on-gold hover:bg-cr-gold-hover",
  secondary: "bg-cr-soft text-cr-on-soft hover:bg-cr-soft-hover",
  ghost: "text-cr-ink hover:bg-cr-subtle",
  danger: "bg-cr-danger text-cr-on-danger hover:opacity-90",
};

const sizes = {
  sm: "h-8 px-3 text-xs",
  md: "h-10 px-4 text-sm",
  lg: "h-12 px-6 text-base",
};

export type ButtonProps = ComponentProps<"button"> & {
  /** Use one primary button per view. Gold is for the rare offer that should stand out from it. */
  variant?: keyof typeof variants;
  size?: keyof typeof sizes;
  /** Shows that work is under way and ignores presses, but keeps focus and the label. */
  busy?: boolean;
};

export function Button({
  variant = "primary",
  size = "md",
  busy = false,
  type = "button",
  className,
  children,
  onClick,
  ...props
}: ButtonProps) {
  function handleClick(event: MouseEvent<HTMLButtonElement>) {
    if (busy) {
      event.preventDefault();
      event.stopPropagation();
      return;
    }
    onClick?.(event);
  }

  return (
    <button
      {...props}
      type={type}
      aria-busy={busy || undefined}
      aria-disabled={busy || props["aria-disabled"]}
      onClick={handleClick}
      className={cn(
        "cr-focus inline-flex max-w-full min-w-0 shrink-0 cursor-pointer items-center justify-center gap-2 rounded-cr font-semibold transition-transform duration-150 active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-50 aria-disabled:cursor-default motion-reduce:transition-none pointer-coarse:min-h-11 [&_svg]:shrink-0",
        variants[variant],
        sizes[size],
        className
      )}
    >
      {busy && (
        <span
          aria-hidden
          className="size-4 shrink-0 animate-spin rounded-full border-2 border-current border-t-transparent motion-reduce:animate-none"
        />
      )}
      <span className="flex min-w-0 items-center gap-2">
        {typeof children === "string" ? <span className="truncate">{children}</span> : children}
      </span>
    </button>
  );
}

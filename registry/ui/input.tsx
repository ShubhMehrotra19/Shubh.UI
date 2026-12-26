"use client";

import { useId, type ComponentProps } from "react";
import { cn } from "@/registry/lib/cn";

export type InputProps = ComponentProps<"input"> & {
  label: string;
  /** Help that stays visible while typing. */
  hint?: string;
  /** What is wrong and how to fix it. Marks the field as invalid. */
  error?: string;
};

export function Input({ label, hint, error, id, className, ...props }: InputProps) {
  const generated = useId();
  const field = id ?? generated;
  const described = [
    error && `${field}-error`,
    hint && `${field}-hint`,
    props["aria-describedby"],
  ].filter(Boolean);

  return (
    <div className="flex w-full min-w-0 flex-col gap-1.5">
      <label htmlFor={field} className="text-sm font-semibold text-cr-ink">
        {label}
      </label>
      <input
        {...props}
        id={field}
        aria-invalid={error ? true : props["aria-invalid"]}
        aria-describedby={described.length ? described.join(" ") : undefined}
        className={cn(
          "cr-focus h-10 w-full min-w-0 rounded-cr border border-cr-control bg-cr-surface px-3 text-base text-cr-ink placeholder:text-cr-muted disabled:cursor-not-allowed disabled:opacity-50 aria-invalid:border-cr-danger sm:text-sm pointer-coarse:h-11",
          className
        )}
      />
      {error && (
        <p id={`${field}-error`} className="text-sm font-medium text-cr-danger">
          {error}
        </p>
      )}
      {hint && (
        <p id={`${field}-hint`} className="text-sm text-cr-muted">
          {hint}
        </p>
      )}
    </div>
  );
}

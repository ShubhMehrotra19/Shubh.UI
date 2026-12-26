"use client";

import { Checkbox as Base } from "@base-ui/react/checkbox";
import type { ComponentProps } from "react";
import { cn } from "@/registry/lib/cn";
import { FieldNotes, useField, type FieldProps } from "@/registry/lib/field";
import { Icon } from "@/registry/lib/icons";
import { useFormReset } from "@/registry/lib/use-form-reset";

export type CheckboxProps = Omit<ComponentProps<typeof Base.Root>, "className"> &
  FieldProps & {
    /** Keeps the label for screen readers only, for a column of boxes in a table. */
    hideLabel?: boolean;
    className?: string;
  };

export function Checkbox({ label, hint, error, hideLabel = false, id, className, ...props }: CheckboxProps) {
  const field = useField({ id, hint, error, describedBy: props["aria-describedby"] });
  const reset = useFormReset(field.labelId);
  return (
    <div className={cn("flex min-w-0 flex-col gap-1", className)}>
      <label id={field.labelId} className="flex w-fit cursor-pointer items-start gap-3 text-sm font-medium wrap-anywhere text-cr-ink has-data-disabled:cursor-not-allowed has-data-disabled:opacity-50 pointer-coarse:min-h-11 pointer-coarse:min-w-11 pointer-coarse:items-center">
        <Base.Root
          {...props}
          {...field.control}
          key={reset}
          aria-invalid={field.control["aria-invalid"] ?? props["aria-invalid"]}
          id={id}
          className="cr-focus grid size-5 shrink-0 place-items-center rounded-[calc(var(--radius-cr)*0.7)] border border-cr-control bg-cr-surface text-cr-on-primary aria-invalid:border-cr-danger data-checked:border-cr-primary data-checked:bg-cr-primary data-indeterminate:border-cr-primary data-indeterminate:bg-cr-primary forced-colors:data-checked:bg-[Highlight] forced-colors:data-checked:text-[HighlightText]"
        >
          <Base.Indicator>
            <Icon name={props.indeterminate ? "minus" : "check"} className="block size-3.5" strokeWidth="2.25" />
          </Base.Indicator>
        </Base.Root>
        <span className={hideLabel ? "sr-only" : undefined}>{label}</span>
      </label>
      <FieldNotes id={field.id} hint={hint} error={error} className="ps-8" />
    </div>
  );
}

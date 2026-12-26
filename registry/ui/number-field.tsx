"use client";

import { NumberField as Base } from "@base-ui/react/number-field";
import { cn } from "@/registry/lib/cn";
import { control, Field, useField, type FieldProps } from "@/registry/lib/field";
import { Icon } from "@/registry/lib/icons";
import { useFormReset } from "@/registry/lib/use-form-reset";

export type NumberFieldProps = FieldProps & {
  value?: number | null;
  defaultValue?: number;
  /** Gives `null` when the box is emptied. */
  onValueChange?: (value: number | null) => void;
  /** The buttons stop here. If someone types past it, the browser holds the form back. */
  min?: number;
  max?: number;
  step?: number;
  /** How the number is written, such as `{ style: "currency", currency: "EUR" }`. */
  format?: Intl.NumberFormatOptions;
  /** How numbers are written and read. In `en-US` a comma is skipped; in `de-DE` it starts the decimals. */
  locale?: string;
  name?: string;
  required?: boolean;
  disabled?: boolean;
  id?: string;
  className?: string;
};

const side =
  "grid w-10 shrink-0 cursor-pointer place-items-center text-cr-muted hover:bg-cr-subtle hover:text-cr-ink data-disabled:cursor-not-allowed data-disabled:opacity-40 pointer-coarse:w-11";

/** A number to type, or to change with the buttons and the arrow keys. */
export function NumberField({ label, hint, error, locale = "en-US", id, className, ...props }: NumberFieldProps) {
  const field = useField({ id, hint, error });
  const reset = useFormReset(field.id);
  return (
    <Field id={field.id} label={label} hint={hint} error={error}>
      <Base.Root key={reset} allowOutOfRange {...props} locale={locale} id={field.id}>
        <Base.Group
          data-invalid={error ? "" : undefined}
          className={cn(
            control,
            "flex h-10 overflow-hidden px-0 has-[input:focus-visible]:outline-2 has-[input:focus-visible]:outline-offset-2 has-[input:focus-visible]:outline-cr-focus data-disabled:opacity-50 data-invalid:border-cr-danger pointer-coarse:h-11",
            className
          )}
        >
          <Base.Decrement aria-label={`Less: ${label}`} className={side}><Icon name="minus" /></Base.Decrement>
          <Base.Input {...field.control} className="min-w-0 flex-1 bg-transparent text-center tabular-nums outline-none" />
          <Base.Increment aria-label={`More: ${label}`} className={side}><Icon name="plus" /></Base.Increment>
        </Base.Group>
      </Base.Root>
    </Field>
  );
}

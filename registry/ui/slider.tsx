"use client";

import { Slider as Base } from "@base-ui/react/slider";
import { cn } from "@/registry/lib/cn";
import { FieldNotes, useField, type FieldProps } from "@/registry/lib/field";
import { useFormReset } from "@/registry/lib/use-form-reset";

export type SliderProps = FieldProps & {
  value?: number;
  defaultValue?: number;
  onValueChange?: (value: number) => void;
  /** Runs once, when the person lets go. Use it to save. */
  onValueCommitted?: (value: number) => void;
  min?: number;
  max?: number;
  step?: number;
  /** Puts the value in words, for the screen and for screen readers. */
  formatValue?: (value: number) => string;
  name?: string;
  disabled?: boolean;
  id?: string;
  className?: string;
};

export function Slider({
  label,
  hint,
  error,
  formatValue = String,
  onValueChange,
  onValueCommitted,
  defaultValue,
  value,
  min = 0,
  id,
  className,
  ...props
}: SliderProps) {
  const field = useField({ id, hint, error });
  const reset = useFormReset(`${field.id}-top`);
  return (
    <Base.Root
      {...props}
      key={reset}
      id={field.id}
      min={min}
      value={value}
      defaultValue={value === undefined ? (defaultValue ?? min) : undefined}
      onValueChange={(next) => onValueChange?.(next as number)}
      onValueCommitted={(next) => onValueCommitted?.(next as number)}
      className={cn("flex w-full min-w-0 flex-col data-disabled:opacity-50", className)}
    >
      <div id={`${field.id}-top`} className="flex items-baseline justify-between gap-4 text-sm text-cr-ink">
        <Base.Label className="min-w-0 font-semibold wrap-anywhere">{label}</Base.Label>
        <Base.Value className="shrink-0 tabular-nums text-cr-muted">
          {(_, values) => formatValue(values[0])}
        </Base.Value>
      </div>
      <Base.Control className="flex h-10 cursor-pointer touch-none items-center px-2.5 select-none data-disabled:cursor-not-allowed pointer-coarse:h-11">
        <Base.Track className="h-1.5 w-full rounded-full bg-cr-line forced-colors:border forced-colors:border-[ButtonText]">
          <Base.Indicator className="rounded-full bg-cr-primary forced-colors:bg-[Highlight]" />
          <Base.Thumb
            aria-describedby={field.control["aria-describedby"]}
            getAriaValueText={(_, current) => formatValue(current)}
            inputRef={(input) => {
              // Base UI doesn't pass this one on.
              if (error) input?.setAttribute("aria-invalid", "true");
              else input?.removeAttribute("aria-invalid");
            }}
            data-invalid={error ? "" : undefined}
            className="size-5 rounded-full border-2 border-cr-primary bg-cr-gold data-invalid:border-cr-danger has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-cr-focus"
          />
        </Base.Track>
      </Base.Control>
      <FieldNotes id={field.id} hint={hint} error={error} />
    </Base.Root>
  );
}

"use client";

import { Radio } from "@base-ui/react/radio";
import { RadioGroup as Base } from "@base-ui/react/radio-group";
import { cn } from "@/registry/lib/cn";
import { Field, useField, type FieldProps } from "@/registry/lib/field";
import type { Option } from "@/registry/lib/popup";
import { useFormReset } from "@/registry/lib/use-form-reset";

export type RadioGroupProps = FieldProps & {
  options: Option[];
  value?: string;
  defaultValue?: string;
  onValueChange?: (value: string) => void;
  name?: string;
  required?: boolean;
  disabled?: boolean;
  id?: string;
  className?: string;
};

export function RadioGroup({ label, hint, error, options, onValueChange, id, className, ...props }: RadioGroupProps) {
  const field = useField({ id, hint, error });
  const reset = useFormReset(field.id);
  return (
    <Field group id={field.id} label={label} hint={hint} error={error}>
      <Base
        key={reset}
        {...props}
        {...field.control}
        id={field.id}
        aria-labelledby={field.labelId}
        onValueChange={(value) => onValueChange?.(value as string)}
        className={cn("flex flex-col gap-3 py-1 pointer-coarse:gap-0", className)}
      >
        {options.map((item, index) => {
          const hintId = item.hint && `${field.id}-${index}-hint`;
          return (
            <div key={item.value}>
              <label className="flex w-fit cursor-pointer items-center gap-3 text-sm font-medium wrap-anywhere text-cr-ink has-data-disabled:cursor-not-allowed has-data-disabled:opacity-50 pointer-coarse:min-h-11">
                <Radio.Root
                  value={item.value}
                  disabled={item.disabled}
                  aria-describedby={hintId}
                  className="cr-focus grid size-5 shrink-0 place-items-center rounded-full border border-cr-control bg-cr-surface data-checked:border-cr-primary data-checked:bg-cr-primary"
                >
                  <Radio.Indicator className="size-2.5 rounded-full bg-cr-gold forced-colors:bg-[Highlight]" />
                </Radio.Root>
                {item.label}
              </label>
              {hintId && <p id={hintId} className="ps-8 text-sm wrap-anywhere text-cr-muted">{item.hint}</p>}
            </div>
          );
        })}
      </Base>
    </Field>
  );
}

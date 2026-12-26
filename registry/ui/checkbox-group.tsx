"use client";

import { CheckboxGroup as Base } from "@base-ui/react/checkbox-group";
import { cn } from "@/registry/lib/cn";
import { Field, useField, type FieldProps } from "@/registry/lib/field";
import type { Option } from "@/registry/lib/popup";
import { useFormReset } from "@/registry/lib/use-form-reset";
import { useOwnValue } from "@/registry/lib/use-own-value";
import { Checkbox } from "@/registry/ui/checkbox";

export type CheckboxGroupProps = FieldProps & {
  options: Option[];
  value?: string[];
  defaultValue?: string[];
  onValueChange?: (value: string[]) => void;
  /** Adds a box above the others that turns all of them on or off. */
  allLabel?: string;
  /** Sent once for each box that is on. */
  name?: string;
  disabled?: boolean;
  id?: string;
  className?: string;
};

/** Several choices from a short list, all in view. */
export function CheckboxGroup({ label, hint, error, options, value, defaultValue, onValueChange, allLabel, name, disabled, id, className }: CheckboxGroupProps) {
  const field = useField({ id, hint, error });
  const [current, setOwn] = useOwnValue(value, defaultValue ?? []);
  useFormReset(field.labelId, () => setOwn(defaultValue ?? []));
  return (
    <Field group id={field.id} label={label} hint={hint} error={error} className={className}>
      <Base
        aria-labelledby={field.labelId}
        aria-describedby={field.control["aria-describedby"]}
        value={current ?? []}
        onValueChange={(next) => {
          setOwn(next);
          onValueChange?.(next);
        }}
        allValues={options.filter((item) => !item.disabled).map((item) => item.value)}
        disabled={disabled}
        className="flex flex-col gap-2.5 pt-1 pointer-coarse:gap-0"
      >
        {allLabel && <Checkbox parent label={allLabel} indeterminate={!!current?.length && current.length < options.filter((item) => !item.disabled).length} />}
        {options.map((item) => (
          <Checkbox key={item.value} name={name} value={item.value} label={item.label} hint={item.hint} disabled={item.disabled} className={cn(allLabel && "ms-8")} />
        ))}
      </Base>
    </Field>
  );
}

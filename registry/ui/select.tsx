"use client";

import { Select as Base } from "@base-ui/react/select";
import { cn } from "@/registry/lib/cn";
import { control, Field, useField, type FieldProps } from "@/registry/lib/field";
import { Icon } from "@/registry/lib/icons";
import { option, popup, type Container, type Option } from "@/registry/lib/popup";
import { useFormReset } from "@/registry/lib/use-form-reset";
import { useOwnValue } from "@/registry/lib/use-own-value";

export type SelectProps = FieldProps & {
  options: Option[];
  value?: string | null;
  defaultValue?: string;
  onValueChange?: (value: string) => void;
  /** Shown until something is chosen. */
  placeholder?: string;
  name?: string;
  required?: boolean;
  disabled?: boolean;
  id?: string;
  className?: string;
  container?: Container;
};

export function Select({
  label,
  hint,
  error,
  options,
  value,
  defaultValue,
  onValueChange,
  placeholder = "Choose one",
  id,
  className,
  container,
  ...props
}: SelectProps) {
  const field = useField({ id, hint, error });
  const [current, setOwn] = useOwnValue(value, defaultValue ?? null);
  const reset = useFormReset(field.id, () => setOwn(defaultValue ?? null));
  // Never sends a value it can't show. One whose option arrives later is kept.
  const chosen = options.find((item) => item.value === current);
  return (
    <Field id={field.id} label={label} hint={hint} error={error}>
      <Base.Root<string>
        key={reset}
        {...props}
        items={options}
        value={chosen?.value ?? null}
        onValueChange={(next) => {
          if (next === null) return;
          setOwn(next);
          onValueChange?.(next);
        }}
      >
        <Base.Trigger
          {...field.control}
          id={field.id}
          className={cn(
            control,
            "flex h-10 cursor-pointer items-center justify-between gap-2 text-left data-disabled:cursor-not-allowed data-disabled:opacity-50 pointer-coarse:h-11",
            className
          )}
        >
          <Base.Value className="min-w-0 truncate">
            {chosen?.label ?? <span className="text-cr-muted">{placeholder}</span>}
          </Base.Value>
          <Icon name="down" className="text-cr-muted" />
        </Base.Trigger>
        <Base.Portal container={container}>
          <Base.Positioner sideOffset={4} alignItemWithTrigger={false} className="z-50 outline-none">
            <Base.Popup className={cn(popup, "min-w-(--anchor-width)")}>
              <Base.List
                aria-label={label}
                className="max-h-[min(20rem,var(--available-height))] scroll-py-1 overflow-y-auto overscroll-contain p-1 outline-none"
              >
                {options.map((item) => (
                  <Base.Item key={item.value} value={item.value} label={item.label} disabled={item.disabled} className={option}>
                    <span className="min-w-0 flex-1">
                      <Base.ItemText className="block">{item.label}</Base.ItemText>
                      {item.hint && <span className="block text-xs text-cr-muted">{item.hint}</span>}
                    </span>
                    <Base.ItemIndicator>
                      <Icon name="check" />
                    </Base.ItemIndicator>
                  </Base.Item>
                ))}
              </Base.List>
            </Base.Popup>
          </Base.Positioner>
        </Base.Portal>
      </Base.Root>
    </Field>
  );
}

"use client";

import { Select as Base } from "@base-ui/react/select";
import { cn } from "@/registry/lib/cn";
import { control, Field, useField, type FieldProps } from "@/registry/lib/field";
import { Icon } from "@/registry/lib/icons";
import { option, popup, type Container, type Option } from "@/registry/lib/popup";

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
  return (
    <Field id={field.id} label={label} hint={hint} error={error}>
      <Base.Root<string>
        {...props}
        items={options}
        value={value}
        defaultValue={defaultValue}
        onValueChange={(next) => next !== null && onValueChange?.(next)}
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
            {(chosen: string | null) =>
              options.find((item) => item.value === chosen)?.label ?? (
                <span className="text-cr-muted">{placeholder}</span>
              )
            }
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

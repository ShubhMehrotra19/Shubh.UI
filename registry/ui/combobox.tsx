"use client";

import { Combobox as Base } from "@base-ui/react/combobox";
import { cn } from "@/registry/lib/cn";
import { control, Field, useField, type FieldProps } from "@/registry/lib/field";
import { Icon } from "@/registry/lib/icons";
import { option, popup, type Container, type Option } from "@/registry/lib/popup";

export type ComboboxProps = FieldProps & {
  options: Option[];
  value?: string | null;
  defaultValue?: string;
  /** Gives `null` when the choice is cleared. */
  onValueChange?: (value: string | null) => void;
  placeholder?: string;
  /** Shown when nothing matches what was typed. */
  emptyText?: string;
  name?: string;
  required?: boolean;
  disabled?: boolean;
  id?: string;
  className?: string;
  container?: Container;
};

const small =
  "cr-focus grid size-8 cursor-pointer place-items-center rounded-cr text-cr-muted hover:text-cr-ink data-disabled:pointer-events-none data-disabled:opacity-50";

/** A select you can type in to narrow the list. */
export function Combobox({
  label,
  hint,
  error,
  options,
  value,
  defaultValue,
  onValueChange,
  placeholder,
  emptyText = "Nothing matches.",
  id,
  className,
  container,
  ...props
}: ComboboxProps) {
  const field = useField({ id, hint, error });
  const find = (wanted?: string | null) => options.find((item) => item.value === wanted) ?? null;
  return (
    <Field id={field.id} label={label} hint={hint} error={error}>
      <Base.Root<Option>
        {...props}
        items={options}
        value={value === undefined ? undefined : find(value)}
        defaultValue={find(defaultValue)}
        isItemEqualToValue={(a, b) => a.value === b.value}
        onValueChange={(next) => onValueChange?.(next?.value ?? null)}
        autoHighlight
      >
        <Base.InputGroup className="relative">
          <Base.Input
            {...field.control}
            id={field.id}
            placeholder={placeholder}
            className={cn(control, "h-10 pr-18 pointer-coarse:h-11", className)}
          />
          <div className="absolute inset-y-0 right-1 flex items-center">
            <Base.Clear aria-label="Clear" className={small}>
              <Icon name="close" />
            </Base.Clear>
            <Base.Trigger aria-label={`Show choices for ${label}`} className={small}>
              <Icon name="down" />
            </Base.Trigger>
          </div>
        </Base.InputGroup>
        <Base.Portal container={container}>
          <Base.Positioner sideOffset={4} className="z-50 outline-none">
            <Base.Popup className={cn(popup, "w-(--anchor-width)")}>
              <Base.Empty>
                <p className="px-3.5 py-3 text-sm text-cr-muted">{emptyText}</p>
              </Base.Empty>
              <Base.List
                aria-label={label}
                className="max-h-[min(20rem,var(--available-height))] scroll-py-1 overflow-y-auto overscroll-contain p-1 outline-none data-empty:p-0"
              >
                {(item: Option) => (
                  <Base.Item key={item.value} value={item} disabled={item.disabled} className={option}>
                    <span className="min-w-0 flex-1">
                      {item.label}
                      {item.hint && <span className="block text-xs text-cr-muted">{item.hint}</span>}
                    </span>
                    <Base.ItemIndicator>
                      <Icon name="check" />
                    </Base.ItemIndicator>
                  </Base.Item>
                )}
              </Base.List>
            </Base.Popup>
          </Base.Positioner>
        </Base.Portal>
      </Base.Root>
    </Field>
  );
}

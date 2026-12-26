"use client";

import { Popover } from "@base-ui/react/popover";
import { useRef, useState } from "react";
import { Calendar, dayOf, inWords, toField, type Day } from "@/registry/lib/calendar";
import { cn } from "@/registry/lib/cn";
import { control, Field, useField, type FieldProps } from "@/registry/lib/field";
import { Icon } from "@/registry/lib/icons";
import { popup, type Container } from "@/registry/lib/popup";
import { useFormReset } from "@/registry/lib/use-form-reset";
import { useOwnValue } from "@/registry/lib/use-own-value";

export type DatePickerProps = FieldProps & {
  /** A Date, or text such as `2026-02-06`. Use text for a day that comes from a server. */
  value?: Day | null;
  defaultValue?: Day;
  /** Gives `null` when the date is cleared. */
  onValueChange?: (value: Date | null) => void;
  /** The first day that can be chosen. The time of day is ignored. */
  min?: Day;
  /** The last day that can be chosen. The time of day is ignored. */
  max?: Day;
  placeholder?: string;
  /** Sent with a form as `2026-02-06`. */
  name?: string;
  /** Holds the form back until a day is chosen, and takes away the Clear button. */
  required?: boolean;
  disabled?: boolean;
  /** Language for the month, the days and the chosen date. */
  locale?: string;
  /** 0 is Sunday, 1 is Monday. */
  weekStartsOn?: 0 | 1 | 2 | 3 | 4 | 5 | 6;
  id?: string;
  className?: string;
  container?: Container;
};

export function DatePicker({
  label,
  hint,
  error,
  value,
  defaultValue,
  onValueChange,
  min,
  max,
  placeholder = "Choose a date",
  name,
  required = false,
  disabled = false,
  locale = "en-US",
  weekStartsOn = 0,
  id,
  className,
  container,
}: DatePickerProps) {
  const field = useField({ id, hint, error });
  const [open, setOpen] = useState(false);
  const [day, setOwn] = useOwnValue<Day>(value, defaultValue ?? null);
  const chosen = day ? dayOf(day) : null;
  const trigger = useRef<HTMLButtonElement>(null);
  useFormReset(field.id, () => setOwn(defaultValue ?? null));
  const focused = useRef<HTMLButtonElement>(null);

  function choose(next: Date | null) {
    setOwn(next);
    onValueChange?.(next);
    setOpen(false);
  }

  return (
    <Field id={field.id} label={label} hint={hint} error={error}>
      <div className="relative">
      <Popover.Root open={open} onOpenChange={setOpen}>
        <Popover.Trigger
          ref={trigger}
          id={field.id}
          disabled={disabled}
          aria-labelledby={`${field.labelId} ${field.id}-value`}
          aria-describedby={[required && `${field.id}-required`, field.control["aria-describedby"]].filter(Boolean).join(" ") || undefined}
          data-invalid={error ? "" : undefined}
          className={cn(
            control,
            "flex h-10 cursor-pointer items-center justify-between gap-2 text-left data-invalid:border-cr-danger pointer-coarse:h-11",
            className
          )}
        >
          <span id={`${field.id}-value`} className={cn("min-w-0 truncate", !chosen && "text-cr-muted")}>
            {chosen ? inWords(chosen, locale, { dateStyle: "long" }) : placeholder}
          </span>
          <Icon name="calendar" className="text-cr-muted" />
        </Popover.Trigger>
        <Popover.Portal container={container}>
          <Popover.Positioner sideOffset={4} align="start" collisionPadding={8} className="z-50 outline-none">
            <Popover.Popup aria-label={label} initialFocus={focused} className={cn(popup, "max-h-(--available-height) overflow-y-auto p-3")}>
              <Calendar
                from={chosen}
                to={chosen}
                focused={focused}
                min={min ? dayOf(min) : undefined}
                max={max ? dayOf(max) : undefined}
                locale={locale}
                weekStartsOn={weekStartsOn}
                onChoose={choose}
              />
              {chosen && !required && (
                <button
                  type="button"
                  onClick={() => choose(null)}
                  className="cr-focus mt-1 h-9 w-full cursor-pointer rounded-cr text-sm font-semibold hover:bg-cr-subtle pointer-coarse:h-11"
                >
                  Clear
                </button>
              )}
            </Popover.Popup>
          </Popover.Positioner>
        </Popover.Portal>
      </Popover.Root>
      {required && <span id={`${field.id}-required`} hidden>Required</span>}
      {(name || required) && (
        // What the form sends. Not `type="hidden"`, which a browser never checks.
        <input
          tabIndex={-1}
          aria-hidden
          name={name}
          required={required}
          disabled={disabled}
          value={chosen ? toField(chosen) : ""}
          onChange={() => {}}
          onFocus={() => trigger.current?.focus()}
          className="pointer-events-none absolute bottom-0 left-1/2 size-px opacity-0"
        />
      )}
      </div>
    </Field>
  );
}


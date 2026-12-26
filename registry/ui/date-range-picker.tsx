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

export type DateRange = { from: Date; to: Date };

export type DateRangePickerProps = FieldProps & {
  /** Each end is a Date, or text such as `2026-02-06`. Use text for days that come from a server. */
  value?: { from: Day; to: Day } | null;
  defaultValue?: { from: Day; to: Day };
  /** Runs when both days are chosen, and with `null` when they are cleared. */
  onValueChange?: (value: DateRange | null) => void;
  min?: Day;
  max?: Day;
  placeholder?: string;
  /** Sends the first day under this name, as `2026-02-06`. */
  fromName?: string;
  toName?: string;
  disabled?: boolean;
  locale?: string;
  /** 0 is Sunday, 1 is Monday. */
  weekStartsOn?: 0 | 1 | 2 | 3 | 4 | 5 | 6;
  id?: string;
  className?: string;
  container?: Container;
};

/** Two presses on one calendar: the first day, then the last. */
export function DateRangePicker({
  label,
  hint,
  error,
  value,
  defaultValue,
  onValueChange,
  min,
  max,
  placeholder = "Choose dates",
  fromName,
  toName,
  disabled = false,
  locale = "en-US",
  weekStartsOn = 0,
  id,
  className,
  container,
}: DateRangePickerProps) {
  const field = useField({ id, hint, error });
  const [open, setOpen] = useState(false);
  const [days, setOwn] = useOwnValue<{ from: Day; to: Day }>(value, defaultValue ?? null);
  const chosen = days ? { from: dayOf(days.from), to: dayOf(days.to) } : null;
  /** The first day, while waiting for the last. */
  const [first, setFirst] = useState<Date | null>(null);
  const focused = useRef<HTMLButtonElement>(null);
  useFormReset(field.id, () => setOwn(defaultValue ?? null));
  const short = (date: Date) => inWords(date, locale, { dateStyle: "medium" });

  function finish(next: DateRange | null) {
    setOwn(next);
    onValueChange?.(next);
    setFirst(null);
    setOpen(false);
  }

  return (
    <Field id={field.id} label={label} hint={hint} error={error}>
      <Popover.Root
        open={open}
        onOpenChange={(next) => {
          setOpen(next);
          setFirst(null);
        }}
      >
        <Popover.Trigger
          id={field.id}
          disabled={disabled}
          aria-labelledby={`${field.labelId} ${field.id}-value`}
          aria-describedby={field.control["aria-describedby"]}
          data-invalid={error ? "" : undefined}
          className={cn(
            control,
            "flex h-10 cursor-pointer items-center justify-between gap-2 text-left data-invalid:border-cr-danger pointer-coarse:h-11",
            className
          )}
        >
          <span id={`${field.id}-value`} className={cn("min-w-0 truncate", !chosen && "text-cr-muted")}>
            {chosen ? `${short(chosen.from)} to ${short(chosen.to)}` : placeholder}
          </span>
          <Icon name="calendar" className="text-cr-muted" />
        </Popover.Trigger>
        <Popover.Portal container={container}>
          <Popover.Positioner sideOffset={4} align="start" collisionPadding={8} className="z-50 outline-none">
            <Popover.Popup aria-label={label} initialFocus={focused} className={cn(popup, "max-h-(--available-height) overflow-y-auto p-3")}>
              <Calendar
                from={first ?? chosen?.from ?? null}
                to={first ?? chosen?.to ?? null}
                focused={focused}
                min={min ? dayOf(min) : undefined}
                max={max ? dayOf(max) : undefined}
                locale={locale}
                weekStartsOn={weekStartsOn}
                onChoose={(day) => {
                  if (!first) setFirst(day);
                  else finish(day < first ? { from: day, to: first } : { from: first, to: day });
                }}
              />
              <p role="status" className="min-h-5 text-center text-sm text-cr-muted">
                {first ? `From ${short(first)}. Now the last day.` : "Choose the first day."}
              </p>
              {chosen && !first && (
                <button
                  type="button"
                  onClick={() => finish(null)}
                  className="cr-focus mt-1 h-9 w-full cursor-pointer rounded-cr text-sm font-semibold hover:bg-cr-subtle pointer-coarse:h-11"
                >
                  Clear
                </button>
              )}
            </Popover.Popup>
          </Popover.Positioner>
        </Popover.Portal>
      </Popover.Root>
      {chosen && fromName && <input type="hidden" name={fromName} value={toField(chosen.from)} disabled={disabled} />}
      {chosen && toName && <input type="hidden" name={toName} value={toField(chosen.to)} disabled={disabled} />}
    </Field>
  );
}

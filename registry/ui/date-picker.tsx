"use client";

import { Popover } from "@base-ui/react/popover";
import { useEffect, useRef, useState, type KeyboardEvent } from "react";
import { cn } from "@/registry/lib/cn";
import { control, Field, useField, type FieldProps } from "@/registry/lib/field";
import { Icon } from "@/registry/lib/icons";
import { popup, type Container } from "@/registry/lib/popup";
import { useFormReset } from "@/registry/lib/use-form-reset";
import { useOwnValue } from "@/registry/lib/use-own-value";

export type DatePickerProps = FieldProps & {
  value?: Date | null;
  defaultValue?: Date;
  /** Gives `null` when the date is cleared. */
  onValueChange?: (value: Date | null) => void;
  /** The first day that can be chosen. The time of day is ignored. */
  min?: Date;
  /** The last day that can be chosen. The time of day is ignored. */
  max?: Date;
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

const dayOf = (date: Date) => new Date(date.getFullYear(), date.getMonth(), date.getDate());
const addDays = (date: Date, days: number) => new Date(date.getFullYear(), date.getMonth(), date.getDate() + days);
/** January 31 plus one month is the last day of February. */
const addMonths = (date: Date, months: number) => {
  const last = new Date(date.getFullYear(), date.getMonth() + months + 1, 0);
  return new Date(last.getFullYear(), last.getMonth(), Math.min(date.getDate(), last.getDate()));
};
const isSameDay = (a?: Date | null, b?: Date | null) => !!a && !!b && +dayOf(a) === +dayOf(b);
const toField = (date: Date) =>
  [String(date.getFullYear()).padStart(4, "0"), date.getMonth() + 1, date.getDate()]
    .map((part) => String(part).padStart(2, "0"))
    .join("-");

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
  const [chosen, setOwn] = useOwnValue(value, defaultValue ?? null);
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
            {chosen ? chosen.toLocaleDateString(locale, { dateStyle: "long" }) : placeholder}
          </span>
          <Icon name="calendar" className="text-cr-muted" />
        </Popover.Trigger>
        <Popover.Portal container={container}>
          <Popover.Positioner sideOffset={4} align="start" collisionPadding={8} className="z-50 outline-none">
            <Popover.Popup aria-label={label} initialFocus={focused} className={cn(popup, "max-h-(--available-height) overflow-y-auto p-3")}>
              <Calendar
                chosen={chosen}
                focused={focused}
                min={min && dayOf(min)}
                max={max && dayOf(max)}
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

function Calendar({
  chosen,
  focused,
  min,
  max,
  locale,
  weekStartsOn,
  onChoose,
}: {
  chosen: Date | null;
  focused: React.RefObject<HTMLButtonElement | null>;
  min?: Date;
  max?: Date;
  locale: string;
  weekStartsOn: number;
  onChoose: (date: Date) => void;
}) {
  const clamp = (date: Date) => (min && date < min ? min : max && date > max ? max : date);
  const [today] = useState(() => dayOf(new Date()));
  /** The day the keyboard is on. Its month is the one shown. */
  const [cursor, setCursor] = useState(() => clamp(dayOf(chosen ?? today)));
  const moveFocus = useRef(false);

  useEffect(() => {
    if (moveFocus.current) focused.current?.focus();
    moveFocus.current = false;
  }, [cursor, focused]);

  const first = new Date(cursor.getFullYear(), cursor.getMonth(), 1);
  const start = addDays(first, -((first.getDay() - weekStartsOn + 7) % 7));
  const weeks = Array.from({ length: 6 }, (_, week) =>
    Array.from({ length: 7 }, (_, day) => addDays(start, week * 7 + day))
  );
  const canGoBack = !min || first > min;
  const canGoOn = !max || addMonths(first, 1) <= max;
  const outside = (date: Date) => (min && date < min) || (max && date > max);

  function handleKeys(event: KeyboardEvent) {
    const column = (cursor.getDay() - weekStartsOn + 7) % 7;
    const sideways = getComputedStyle(event.currentTarget).direction === "rtl" ? -1 : 1;
    const targets: Record<string, Date> = {
      ArrowLeft: addDays(cursor, -sideways),
      ArrowRight: addDays(cursor, sideways),
      ArrowUp: addDays(cursor, -7),
      ArrowDown: addDays(cursor, 7),
      Home: addDays(cursor, -column),
      End: addDays(cursor, 6 - column),
      PageUp: addMonths(cursor, event.shiftKey ? -12 : -1),
      PageDown: addMonths(cursor, event.shiftKey ? 12 : 1),
    };
    const target = targets[event.key];
    if (!target) return;
    event.preventDefault();
    const next = clamp(target);
    if (+next === +cursor) return;
    moveFocus.current = true;
    setCursor(next);
  }

  const arrow = (name: "left" | "right", label: string, months: number, allowed: boolean) => (
    <button
      type="button"
      aria-label={label}
      aria-disabled={!allowed || undefined}
      onClick={() => allowed && setCursor(clamp(addMonths(cursor, months)))}
      className="cr-focus grid size-9 cursor-pointer place-items-center rounded-cr hover:bg-cr-subtle aria-disabled:cursor-not-allowed aria-disabled:opacity-40 pointer-coarse:size-11"
    >
      <Icon name={name} className="rtl:-scale-x-100" />
    </button>
  );

  return (
    <>
      <div className="flex items-center justify-between gap-2">
        {arrow("left", "Previous month", -1, canGoBack)}
        <p aria-live="polite" className="text-sm font-semibold">
          {cursor.toLocaleDateString(locale, { month: "long", year: "numeric" })}
        </p>
        {arrow("right", "Next month", 1, canGoOn)}
      </div>
      <table
        role="grid"
        aria-label={cursor.toLocaleDateString(locale, { month: "long", year: "numeric" })}
        onKeyDown={handleKeys}
        className="mt-1 border-collapse text-sm"
      >
        <thead>
          <tr>
            {weeks[0].map((date) => (
              <th key={date.getDay()} scope="col" abbr={date.toLocaleDateString(locale, { weekday: "long" })} className="h-8 text-xs font-medium text-cr-muted">
                {date.toLocaleDateString(locale, { weekday: "short" }).slice(0, 2)}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {weeks.map((week) => (
            <tr key={+week[0]}>
              {week.map((date) => {
                const isChosen = isSameDay(date, chosen);
                const isCursor = isSameDay(date, cursor);
                if (date.getMonth() !== cursor.getMonth()) return <td key={+date} className="size-9 p-0 pointer-coarse:size-10" />;
                return (
                  <td key={+date} role="gridcell" aria-selected={isChosen} className="p-0">
                    <button
                      ref={isCursor ? focused : undefined}
                      type="button"
                      tabIndex={isCursor ? 0 : -1}
                      aria-label={date.toLocaleDateString(locale, { dateStyle: "full" })}
                      aria-current={isSameDay(date, today) ? "date" : undefined}
                      aria-disabled={outside(date) || undefined}
                      data-chosen={isChosen ? "" : undefined}
                      onClick={() => outside(date) || onChoose(date)}
                      className="cr-focus grid size-9 cursor-pointer place-items-center rounded-cr tabular-nums focus-visible:relative hover:bg-cr-subtle aria-[current=date]:font-bold aria-[current=date]:underline aria-[current=date]:underline-offset-4 aria-disabled:cursor-not-allowed aria-disabled:opacity-40 data-chosen:bg-cr-primary data-chosen:text-cr-on-primary pointer-coarse:size-10 forced-colors:data-chosen:forced-color-adjust-none forced-colors:data-chosen:bg-[Highlight] forced-colors:data-chosen:text-[HighlightText]"
                    >
                      {date.getDate()}
                    </button>
                  </td>
                );
              })}
            </tr>
          ))}
        </tbody>
      </table>
    </>
  );
}

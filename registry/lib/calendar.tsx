"use client";

import { useEffect, useRef, useState, type KeyboardEvent } from "react";
import { Icon } from "@/registry/lib/icons";

/** A day, as a Date or as `2026-02-06`. Text means the same day in every time zone, so use it for days that come from a server. */
export type Day = Date | string;

/** The day alone, without its hours. */
export function dayOf(day: Day) {
  if (typeof day !== "string") return new Date(day.getFullYear(), day.getMonth(), day.getDate());
  const [year, month, date] = day.slice(0, 10).split("-").map(Number);
  return new Date(year, month - 1, date);
}
/** A date in words. Always in the Gregorian calendar, since that is the one drawn. */
export const inWords = (date: Date, locale: string, options: Intl.DateTimeFormatOptions) => date.toLocaleDateString(locale, { calendar: "gregory", ...options });
const addDays = (date: Date, days: number) => new Date(date.getFullYear(), date.getMonth(), date.getDate() + days);
/** January 31 plus one month is the last day of February. */
const addMonths = (date: Date, months: number) => {
  const last = new Date(date.getFullYear(), date.getMonth() + months + 1, 0);
  return new Date(last.getFullYear(), last.getMonth(), Math.min(date.getDate(), last.getDate()));
};
const isSameDay = (a?: Date | null, b?: Date | null) => !!a && !!b && +dayOf(a) === +dayOf(b);
/** A date as forms send it: `2026-02-06`. */
export const toField = (date: Date) =>
  [String(date.getFullYear()).padStart(4, "0"), date.getMonth() + 1, date.getDate()]
    .map((part) => String(part).padStart(2, "0"))
    .join("-");

/** One month of days. Everything from `from` to `to` is chosen. */
export function Calendar({
  from,
  to,
  focused,
  min,
  max,
  locale,
  weekStartsOn,
  onChoose,
}: {
  from: Date | null;
  to: Date | null;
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
  const [cursor, setCursor] = useState(() => clamp(dayOf(from ?? today)));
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

  const headings = weeks[0].map((date) => inWords(date, locale, { weekday: "short" }).slice(0, 2));
  // Two letters are the same for every day in some languages, such as Arabic.
  const weekday = new Set(headings).size === 7 ? headings : weeks[0].map((date) => inWords(date, locale, { weekday: "narrow" }));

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
          {inWords(cursor, locale, { month: "long", year: "numeric" })}
        </p>
        {arrow("right", "Next month", 1, canGoOn)}
      </div>
      <table
        role="grid"
        aria-label={inWords(cursor, locale, { month: "long", year: "numeric" })}
        onKeyDown={handleKeys}
        className="mt-1 border-collapse text-sm"
      >
        <thead>
          <tr>
            {weeks[0].map((date, index) => (
              <th key={date.getDay()} scope="col" abbr={inWords(date, locale, { weekday: "long" })} className="h-8 text-xs font-medium text-cr-muted">
                {weekday[index]}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {weeks.map((week) => (
            <tr key={+week[0]}>
              {week.map((date) => {
                const isChosen = isSameDay(date, from) || isSameDay(date, to);
                const isBetween = !!from && !!to && date > dayOf(from) && date < dayOf(to);
                const isCursor = isSameDay(date, cursor);
                if (date.getMonth() !== cursor.getMonth()) return <td key={+date} className="size-9 p-0 pointer-coarse:size-10" />;
                return (
                  <td key={+date} role="gridcell" aria-selected={isChosen || isBetween} className="p-0">
                    <button
                      ref={isCursor ? focused : undefined}
                      type="button"
                      tabIndex={isCursor ? 0 : -1}
                      aria-label={inWords(date, locale, { dateStyle: "full" })}
                      aria-current={isSameDay(date, today) ? "date" : undefined}
                      aria-disabled={outside(date) || undefined}
                      data-chosen={isChosen ? "" : undefined}
                      data-between={isBetween ? "" : undefined}
                      onClick={() => {
                        if (outside(date)) return;
                        setCursor(date);
                        onChoose(date);
                      }}
                      className="cr-focus grid size-9 cursor-pointer place-items-center rounded-cr tabular-nums focus-visible:relative hover:bg-cr-subtle aria-[current=date]:font-bold aria-[current=date]:underline aria-[current=date]:underline-offset-4 aria-disabled:cursor-not-allowed aria-disabled:opacity-40 data-between:bg-cr-soft data-between:text-cr-on-soft data-chosen:bg-cr-primary data-chosen:text-cr-on-primary pointer-coarse:size-10 forced-colors:data-chosen:forced-color-adjust-none forced-colors:data-chosen:bg-[Highlight] forced-colors:data-chosen:text-[HighlightText]"
                    >
                      {date.getDate().toLocaleString(locale)}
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

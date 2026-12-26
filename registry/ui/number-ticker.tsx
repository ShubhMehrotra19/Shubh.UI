"use client";

import { useRef } from "react";
import { cn } from "@/registry/lib/cn";
import { gsap, MOVING, useArrival, useGSAP } from "@/registry/lib/motion";

export type NumberTickerProps = {
  value: number;
  /** Where the first count starts. */
  from?: number;
  /** How the number is written, such as `{ style: "currency", currency: "EUR" }`. */
  format?: Intl.NumberFormatOptions;
  locale?: string;
  className?: string;
};

/** A number that counts to its value when it comes into view, and again when it changes. */
export function NumberTicker({ value, from = 0, format, locale = "en-US", className }: NumberTickerProps) {
  const text = useRef<HTMLSpanElement>(null);
  /** The number on screen. Empty until it has been shown once. */
  const shown = useRef<number | null>(null);
  const counting = useRef<gsap.core.Tween>(undefined);
  const write = (number: number) => new Intl.NumberFormat(locale, format).format(number);
  /** Counts in steps as fine as the value itself, so whole numbers never flash decimals. */
  const places = String(value).split(".")[1]?.length ?? 0;

  function count(start: number, end: number) {
    const now = { number: start };
    const show = () => {
      shown.current = now.number;
      if (text.current) text.current.textContent = write(now.number === end ? end : Number(now.number.toFixed(Math.min(places, 20))));
    };
    counting.current?.kill();
    show();
    counting.current = gsap.to(now, { number: end, duration: 0.8, ease: "power2.out", onUpdate: show });
  }

  const goal = useRef(value);
  useGSAP(() => {
    const last = shown.current;
    goal.current = value;
    if (last === value) return;
    if (last !== null && matchMedia(MOVING).matches) count(last, value);
    else shown.current = value;
  }, [value]);
  useArrival(text, () => count(from, goal.current));

  return (
    <span className={cn("tabular-nums", className)}>
      <span className="sr-only">{write(value)}</span>
      <span ref={text} aria-hidden className="inline-block">{write(value)}</span>
    </span>
  );
}

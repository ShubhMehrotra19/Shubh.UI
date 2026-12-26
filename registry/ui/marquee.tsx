"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { cn } from "@/registry/lib/cn";
import { gsap, PauseButton, useLoop } from "@/registry/lib/motion";

export type MarqueeProps = {
  "aria-label": string;
  children: ReactNode;
  /** Pixels a second. */
  speed?: number;
  /** Runs the other way. */
  reverse?: boolean;
  className?: string;
};

/** A row that runs past without end. It holds while pointed at, and has a pause button. */
export function Marquee({ "aria-label": name, children, speed = 40, reverse = false, className }: MarqueeProps) {
  const window_ = useRef<HTMLDivElement>(null);
  const row = useRef<HTMLDivElement>(null);
  const [{ width, copies }, setSize] = useState({ width: 0, copies: 1 });

  useEffect(() => {
    const [view, first] = [window_.current, row.current?.firstElementChild];
    if (!view || !first) return;
    const size = new ResizeObserver(() => {
      const next = Math.round(first.getBoundingClientRect().width);
      // Enough copies to fill the space, and one more to run in.
      if (next) setSize({ width: next, copies: Math.ceil(view.clientWidth / next) + 1 });
    });
    size.observe(view);
    size.observe(first);
    return () => size.disconnect();
  }, []);

  const { paused, toggle } = useLoop(window_, () => {
    if (!width || !row.current) return;
    const away = getComputedStyle(row.current).direction === "rtl" ? width : -width;
    return gsap.fromTo(row.current, { x: reverse ? away : 0 }, { x: reverse ? 0 : away, duration: width / speed, ease: "none", repeat: -1 });
  }, [width, speed, reverse]);

  return (
    <section aria-label={name} className={cn("flex w-full min-w-0 items-center gap-2", className)}>
      <div ref={window_} className="min-w-0 flex-1 overflow-x-clip motion-safe:cr-fade-ends motion-reduce:overflow-x-auto">
        <div ref={row} className="flex w-max">
          {Array.from({ length: copies }, (_, index) => (
            <div key={index} aria-hidden={index > 0 || undefined} inert={index > 0} className={cn("flex shrink-0 items-center gap-8 pe-8", index > 0 && "motion-reduce:hidden")}>{children}</div>
          ))}
        </div>
      </div>
      <PauseButton paused={paused} onClick={toggle} className="shrink-0" />
    </section>
  );
}

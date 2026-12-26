"use client";

import { Children, useRef, type ReactNode } from "react";
import { cn } from "@/registry/lib/cn";
import { gsap, PauseButton, useLoop } from "@/registry/lib/motion";

export type OrbitProps = {
  "aria-label": string;
  /** What everything goes around. */
  center: ReactNode;
  /** Each child is one thing on the ring. Three to eight look best. */
  children: ReactNode;
  /** Seconds for one turn. */
  seconds?: number;
  reverse?: boolean;
  className?: string;
};

/** Things on a ring that go slowly around a center, and stay upright. */
export function Orbit({ "aria-label": name, center, children, seconds = 40, reverse = false, className }: OrbitProps) {
  const root = useRef<HTMLDivElement>(null);
  const items = Children.toArray(children);
  const { paused, toggle } = useLoop(root, () => {
    const find = gsap.utils.selector(root);
    const turn = reverse ? -360 : 360;
    return gsap
      .timeline({ repeat: -1, defaults: { duration: seconds, ease: "none" } })
      .to(find("[data-ring]"), { rotation: turn }, 0)
      .to(find("[data-item]"), { rotation: -turn }, 0);
  }, [items.length, seconds, reverse]);

  return (
    <section aria-label={name} className={cn("relative mx-auto aspect-square w-full max-w-sm", className)}>
      <div ref={root} className="absolute inset-0">
        <div aria-hidden className="absolute inset-[12%] rounded-full border border-dashed border-cr-line" />
        <div className="absolute inset-0 grid place-items-center">{center}</div>
        <ul data-ring className="pointer-events-none absolute inset-0">
          {items.map((item, index) => {
            const angle = (index / items.length) * 2 * Math.PI - Math.PI / 2;
            return (
              <li
                key={index}
                className="absolute -translate-1/2"
                // Rounded, so the server and the browser write the same.
                style={{ left: `${(50 + 38 * Math.cos(angle)).toFixed(2)}%`, top: `${(50 + 38 * Math.sin(angle)).toFixed(2)}%` }}
              >
                <div data-item className="pointer-events-auto">{item}</div>
              </li>
            );
          })}
        </ul>
      </div>
      <PauseButton paused={paused} onClick={toggle} className="absolute right-0 bottom-0" />
    </section>
  );
}

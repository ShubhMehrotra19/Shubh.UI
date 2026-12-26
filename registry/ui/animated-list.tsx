"use client";

import { useLayoutEffect, useRef, type ReactNode } from "react";
import { gsap, MOVING, useStop } from "@/registry/lib/motion";

export type AnimatedListProps = {
  /** `<li>` elements, each with a `key` that stays with it. */
  children: ReactNode;
  as?: "ul" | "ol";
  "aria-label"?: string;
  className?: string;
};

/** A list whose items slide to their new places when it is sorted, added to or cut down. */
export function AnimatedList({ children, as = "ul", "aria-label": name, className }: AnimatedListProps) {
  const root = useRef<HTMLUListElement>(null);
  /** Where each item stood after the last change. */
  const places = useRef<Map<Element, { x: number; y: number }> | null>(null);

  useLayoutEffect(() => {
    const items = [...(root.current?.children ?? [])] as HTMLElement[];
    const last = places.current;
    places.current = new Map(items.map((item) => [item, { x: item.offsetLeft, y: item.offsetTop }]));
    if (!last || !matchMedia(MOVING).matches) return;
    for (const item of items) {
      const before = last.get(item);
      const now = places.current.get(item)!;
      if (!before) {
        gsap.from(item, { opacity: 0, y: -12, duration: 0.4, ease: "power3.out", clearProps: "transform,opacity" });
      } else if (before.x !== now.x || before.y !== now.y) {
        // It may still be on its way from the change before.
        const x = before.x - now.x + Number(gsap.getProperty(item, "x"));
        const y = before.y - now.y + Number(gsap.getProperty(item, "y"));
        gsap.fromTo(item, { x, y }, { x: 0, y: 0, opacity: 1, duration: 0.4, ease: "power3.out", overwrite: true, clearProps: "transform,opacity" });
      }
    }
  });
  useStop(root);

  const Tag = as as "ul";
  return <Tag ref={root} aria-label={name} className={className}>{children}</Tag>;
}

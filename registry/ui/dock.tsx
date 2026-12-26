"use client";

import { useRef, type ReactNode } from "react";
import { cn } from "@/registry/lib/cn";
import { gsap, MOVING, useStop } from "@/registry/lib/motion";

export type DockItem = { label: string; icon: ReactNode; href?: string; onClick?: () => void; active?: boolean };

export type DockProps = {
  "aria-label": string;
  /** With `href` an item is a link, and without it a button. */
  items: DockItem[];
  className?: string;
};

const SIZE = 44;
const REACH = 110;

/** A row of icons that grow as the mouse comes near. */
export function Dock({ "aria-label": name, items, className }: DockProps) {
  const row = useRef<HTMLUListElement>(null);
  const bar = useRef<HTMLSpanElement>(null);
  useStop(row);
  useStop(bar);
  function grow(pointer: number | null) {
    const parts = [...(row.current?.children ?? [])] as HTMLElement[];
    const extra = parts.map((part) => {
      const far = pointer === null ? REACH : Math.min(REACH, Math.abs(pointer - part.offsetLeft - SIZE / 2));
      return SIZE * 0.25 * (1 + Math.cos((far / REACH) * Math.PI));
    });
    const all = extra.reduce((sum, more) => sum + more, 0);
    let before = 0;
    parts.forEach((part, index) => {
      // Neighbors make room, half to each side.
      gsap.to(part, { x: before + extra[index] / 2 - all / 2, scale: 1 + extra[index] / SIZE, duration: 0.25, ease: "power2.out", overwrite: true });
      before += extra[index];
    });
    // The bar is two overlapping halves, which move apart to make it longer.
    gsap.to([...(bar.current?.children ?? [])], { x: (index) => (index ? all : -all) / 2, duration: 0.25, ease: "power2.out", overwrite: true });
  }

  return (
    <nav aria-label={name} className={cn("relative isolate w-fit max-w-full p-1.75", className)}>
      <span ref={bar} aria-hidden className="absolute inset-0 -z-1">
        <span className="absolute inset-y-0 left-0 w-3/4 rounded-l-cr border border-r-0 border-cr-line bg-cr-surface" />
        <span className="absolute inset-y-0 right-0 w-3/4 rounded-r-cr border border-l-0 border-cr-line bg-cr-surface" />
      </span>
      <ul
        ref={row}
        onPointerMove={(event) => {
          if (event.pointerType === "mouse" && matchMedia(MOVING).matches) grow(event.clientX - event.currentTarget.getBoundingClientRect().left);
        }}
        onPointerLeave={() => grow(null)}
        className="relative flex flex-wrap"
      >
        {items.map(({ label, icon, href, onClick, active }) => {
          const Tag = (href ? "a" : "button") as "a";
          return (
            <li key={label} className="group relative origin-bottom">
              <Tag
                {...(href ? { href } : { type: "button" })}
                aria-label={label}
                aria-current={active ? "page" : undefined}
                onClick={onClick}
                className="cr-focus grid size-11 cursor-pointer place-items-center rounded-cr text-cr-ink hover:bg-cr-subtle aria-[current=page]:bg-cr-soft aria-[current=page]:text-cr-on-soft"
              >
                {icon}
              </Tag>
              <span aria-hidden className="pointer-events-none absolute bottom-full left-1/2 mb-2 -translate-x-1/2 rounded-cr bg-cr-ink px-2 py-1 text-xs font-medium whitespace-nowrap text-cr-canvas opacity-0 group-hover:opacity-100 group-has-focus-visible:opacity-100">
                {label}
              </span>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}

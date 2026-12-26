"use client";

import { Children, useEffect, useRef, useState, type ReactNode } from "react";
import { cn } from "@/registry/lib/cn";
import { Icon } from "@/registry/lib/icons";

export type CarouselProps = {
  "aria-label": string;
  /** Each child is one slide. */
  children: ReactNode;
  /** How wide a slide is, such as `basis-4/5 sm:basis-1/2`. */
  slideClassName?: string;
  className?: string;
};

/** Slides to swipe, scroll or step through. It never moves by itself. */
export function Carousel({ "aria-label": name, children, slideClassName, className }: CarouselProps) {
  const track = useRef<HTMLUListElement>(null);
  const heading = useRef<number | null>(null);
  const slides = Children.toArray(children);
  const [current, setCurrent] = useState(0);
  const [ends, setEnds] = useState({ start: true, end: slides.length < 2 });

  useEffect(() => {
    const list = track.current;
    if (!list) return;
    function read() {
      if (!list) return;
      const edge = list.getBoundingClientRect();
      const rtl = getComputedStyle(list).direction === "rtl";
      const gaps = [...list.children].map((slide) => {
        const box = slide.getBoundingClientRect();
        return Math.abs(rtl ? edge.right - box.right : box.left - edge.left);
      });
      const moved = Math.abs(list.scrollLeft);
      const end = moved + list.clientWidth >= list.scrollWidth - 2;
      setCurrent(end && moved > 2 ? gaps.length - 1 : gaps.indexOf(Math.min(...gaps)));
      setEnds({ start: moved <= 2, end });
    }
    let rest: ReturnType<typeof setTimeout>;
    function handleScroll() {
      read();
      clearTimeout(rest);
      rest = setTimeout(() => (heading.current = null), 150);
    }
    read();
    list.addEventListener("scroll", handleScroll, { passive: true });
    const observer = new ResizeObserver(read);
    observer.observe(list);
    return () => {
      clearTimeout(rest);
      list.removeEventListener("scroll", handleScroll);
      observer.disconnect();
    };
  }, [slides.length]);

  /** Goes to the next slide edge from where the last press was heading, so quick presses all count. */
  function step(by: number) {
    const list = track.current;
    const first = list?.children[0]?.getBoundingClientRect();
    if (!list || !first) return;
    const rtl = getComputedStyle(list).direction === "rtl";
    const from = heading.current ?? Math.abs(list.scrollLeft);
    const edges = [...list.children].map((slide) => {
      const box = slide.getBoundingClientRect();
      return Math.abs(rtl ? first.right - box.right : box.left - first.left);
    });
    const next = by > 0 ? edges.find((edge) => edge > from + 2) : edges.findLast((edge) => edge < from - 2);
    if (next === undefined) return;
    heading.current = Math.min(next, list.scrollWidth - list.clientWidth);
    list.scrollTo({ left: rtl ? -heading.current : heading.current });
  }

  const arrow = (icon: "left" | "right", label: string, by: number, blocked: boolean) => (
    <button
      type="button"
      aria-label={label}
      aria-disabled={blocked || undefined}
      onClick={() => blocked || step(by)}
      className="cr-focus grid size-10 cursor-pointer place-items-center rounded-cr border border-cr-control bg-cr-surface text-cr-ink hover:bg-cr-subtle aria-disabled:cursor-not-allowed aria-disabled:opacity-40 pointer-coarse:size-11"
    >
      <Icon name={icon} className="rtl:-scale-x-100" />
    </button>
  );

  return (
    <section aria-label={name} aria-roledescription="carousel" className={cn("w-full min-w-0", className)}>
      <ul
        ref={track}
        tabIndex={0}
        aria-label={`${name}, slides`}
        className="cr-focus flex snap-x snap-mandatory gap-4 overflow-x-auto overscroll-x-contain rounded-cr [scrollbar-width:none] motion-safe:scroll-smooth"
      >
        {slides.map((slide, index) => (
          <li key={index} className={cn("min-w-0 shrink-0 basis-full snap-start", slideClassName)}>{slide}</li>
        ))}
      </ul>
      <div className="mt-3 flex items-center justify-between gap-4">
        <p aria-live="polite" className="text-sm tabular-nums text-cr-muted">{current + 1} of {slides.length}</p>
        <div className="flex gap-2">
          {arrow("left", "Previous slide", -1, ends.start)}
          {arrow("right", "Next slide", 1, ends.end)}
        </div>
      </div>
    </section>
  );
}

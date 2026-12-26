"use client";

import { useRef } from "react";
import { cn } from "@/registry/lib/cn";
import { gsap, MOVING, useGSAP } from "@/registry/lib/motion";

export type RotatingWordsProps = {
  /** The first one is where it starts and ends, so make it the strongest. */
  words: string[];
  /** Seconds each word stays. */
  hold?: number;
  className?: string;
};

/** One place in a sentence that goes through a few words, once, and comes back to the first. */
export function RotatingWords({ words, hold = 1.4, className }: RotatingWordsProps) {
  const root = useRef<HTMLSpanElement>(null);
  useGSAP(() => {
    gsap.matchMedia().add(MOVING, () => {
      const parts = gsap.utils.toArray<HTMLElement>("[data-word]", root.current);
      if (parts.length < 2) return;
      const line = gsap.timeline({ defaults: { duration: 0.4 } });
      parts.forEach((part, index) => {
        const next = parts[(index + 1) % parts.length];
        line
          .to(part, { yPercent: -50, opacity: 0, ease: "power2.in", duration: 0.25 }, `+=${hold}`)
          .fromTo(next, { yPercent: 50, opacity: 0 }, { yPercent: 0, opacity: 1, ease: "power3.out", immediateRender: false });
      });
    });
  }, { dependencies: [words.join("\n"), hold], revertOnUpdate: true });
  return (
    <span ref={root} className={cn("inline-grid", className)}>
      <span className="sr-only">{words.join(", ")}</span>
      {words.map((word, index) => (
        <span key={word} data-word aria-hidden className={cn("col-start-1 row-start-1", index > 0 && "opacity-0 select-none")}>{word}</span>
      ))}
    </span>
  );
}

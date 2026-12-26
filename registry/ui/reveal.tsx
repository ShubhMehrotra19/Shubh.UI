"use client";

import { useRef, type ReactNode } from "react";
import { gsap, useArrival } from "@/registry/lib/motion";

export type RevealProps = {
  children: ReactNode;
  as?: "div" | "ul" | "ol" | "section";
  /** Seconds between one child and the next. */
  stagger?: number;
  /** Lays out the children, as on a plain element. */
  className?: string;
};

/** Brings its children in one after another as they come into view. */
export function Reveal({ children, as = "div", stagger = 0.08, className }: RevealProps) {
  const root = useRef<HTMLDivElement>(null);
  useArrival(root, () => {
    const parts = [...(root.current?.children ?? [])];
    if (!parts.length) return;
    gsap.from(parts, { y: 16, opacity: 0, duration: 0.5, ease: "power3.out", stagger: Math.min(stagger, 0.5 / parts.length), clearProps: "transform,opacity" });
  });
  const Tag = as as "div";
  return <Tag ref={root} className={className}>{children}</Tag>;
}

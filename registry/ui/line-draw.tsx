"use client";

import { DrawSVGPlugin } from "gsap/DrawSVGPlugin";
import { useRef, type ReactNode } from "react";
import { cn } from "@/registry/lib/cn";
import { gsap, useArrival } from "@/registry/lib/motion";

gsap.registerPlugin(DrawSVGPlugin);

export type LineDrawProps = {
  /** Says what the drawing shows. */
  label: string;
  viewBox: string;
  /** Shapes with a stroke, in the order to draw them. Filled ones fade in at the end. */
  children: ReactNode;
  /** Seconds for the whole drawing. */
  seconds?: number;
  className?: string;
};

/** A line drawing that draws itself when it comes into view. */
export function LineDraw({ label, viewBox, children, seconds = 1.6, className }: LineDrawProps) {
  const root = useRef<SVGSVGElement>(null);
  useArrival(root, () => {
    const shapes = [...(root.current?.querySelectorAll<SVGGeometryElement>("path, line, polyline, polygon, circle, ellipse, rect") ?? [])];
    const isLine = (shape: Element) => getComputedStyle(shape).fill === "none";
    const lines = shapes.filter(isLine);
    const filled = shapes.filter((shape) => !isLine(shape));
    const line = gsap.timeline();
    if (lines.length) line.from(lines, { drawSVG: 0, duration: seconds / lines.length, ease: "power1.inOut", stagger: seconds / lines.length });
    if (filled.length) line.from(filled, { opacity: 0, duration: 0.4, stagger: 0.04 }, "-=0.3");
  }, [seconds]);
  return (
    <svg ref={root} role="img" aria-label={label} viewBox={viewBox} fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" className={cn("h-auto w-full max-w-sm text-cr-ink", className)}>
      {children}
    </svg>
  );
}

"use client";

import { useRef, type ReactNode } from "react";
import { cn } from "@/registry/lib/cn";
import { gsap, MOVING, useStop } from "@/registry/lib/motion";

export type MagneticProps = {
  /** One control, such as a button. */
  children: ReactNode;
  /** How much of the way it follows, from 0 to 1. */
  pull?: number;
  className?: string;
};

/** Draws a control a little toward the mouse, and lets it spring back. */
export function Magnetic({ children, pull = 0.25, className }: MagneticProps) {
  const inside = useRef<HTMLSpanElement>(null);
  useStop(inside);
  function move(x: number, y: number) {
    gsap.to(inside.current, { x, y, duration: 0.4, ease: "power3.out", overwrite: true });
  }
  return (
    <span
      onPointerMove={(event) => {
        if (event.pointerType !== "mouse" || !matchMedia(MOVING).matches) return;
        const box = event.currentTarget.getBoundingClientRect();
        move((event.clientX - box.left - box.width / 2) * pull, (event.clientY - box.top - box.height / 2) * pull);
      }}
      onPointerLeave={() => move(0, 0)}
      className={cn("-m-3 inline-block p-3", className)}
    >
      <span ref={inside} className="inline-block">{children}</span>
    </span>
  );
}

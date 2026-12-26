"use client";

import { useRef, type ComponentProps, type PointerEvent } from "react";
import { cn } from "@/registry/lib/cn";
import { gsap, MOVING, useStop } from "@/registry/lib/motion";

export type TiltCardProps = ComponentProps<"div"> & {
  /** The most it leans, in degrees. */
  lean?: number;
};

/** A surface that leans toward the mouse. On touch screens it stays flat. */
export function TiltCard({ lean = 8, className, children, onPointerMove, onPointerLeave, ...props }: TiltCardProps) {
  const card = useRef<HTMLDivElement>(null);
  useStop(card);
  function turn(x: number, y: number) {
    gsap.to(card.current, { rotationY: x * lean * 2, rotationX: -y * lean * 2, transformPerspective: 800, duration: 0.5, ease: "power3.out", overwrite: true });
  }
  return (
    <div
      {...props}
      onPointerMove={(event: PointerEvent<HTMLDivElement>) => {
        onPointerMove?.(event);
        if (event.pointerType !== "mouse" || !matchMedia(MOVING).matches) return;
        // Measured on the outside, which doesn't lean, so it never shakes.
        const box = event.currentTarget.getBoundingClientRect();
        turn((event.clientX - box.left) / box.width - 0.5, (event.clientY - box.top) / box.height - 0.5);
      }}
      onPointerLeave={(event: PointerEvent<HTMLDivElement>) => {
        onPointerLeave?.(event);
        turn(0, 0);
      }}
    >
      <div ref={card} className={cn("rounded-cr border border-cr-line bg-cr-surface p-5 text-sm wrap-anywhere text-cr-ink", className)}>{children}</div>
    </div>
  );
}

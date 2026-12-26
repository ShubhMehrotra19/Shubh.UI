"use client";

import { ScrambleTextPlugin } from "gsap/ScrambleTextPlugin";
import { useRef } from "react";
import { cn } from "@/registry/lib/cn";
import { gsap, MOVING, useArrival, useStop } from "@/registry/lib/motion";

gsap.registerPlugin(ScrambleTextPlugin);

export type ScrambleTextProps = {
  /** Plain text, best kept to a few words. */
  children: string;
  /** The characters it passes through. */
  characters?: string;
  /** Scrambles again when pointed at. */
  onPoint?: boolean;
  className?: string;
};

/** Text that sorts itself out of random characters. */
export function ScrambleText({ children, characters = "upperAndLowerCase", onPoint = false, className }: ScrambleTextProps) {
  const text = useRef<HTMLSpanElement>(null);
  useStop(text);
  const play = () => {
    gsap.to(text.current, { duration: 0.9, ease: "none", overwrite: true, scrambleText: { text: children, chars: characters, speed: 0.6, tweenLength: false } });
  };
  useArrival(text, play, [children]);
  return (
    <span onPointerEnter={() => onPoint && matchMedia(MOVING).matches && play()} className={cn("inline-block", className)}>
      <span className="sr-only">{children}</span>
      <span ref={text} aria-hidden>{children}</span>
    </span>
  );
}

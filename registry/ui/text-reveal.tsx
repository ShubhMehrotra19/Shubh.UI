"use client";

import { SplitText } from "gsap/SplitText";
import { useRef } from "react";
import { gsap, useArrival } from "@/registry/lib/motion";

gsap.registerPlugin(SplitText);

export type TextRevealProps = {
  /** Plain text. */
  children: string;
  as?: "p" | "h1" | "h2" | "h3" | "h4" | "span" | "blockquote";
  by?: "words" | "lines";
  /** Seconds to wait first. */
  delay?: number;
  className?: string;
};

/** Text that rises into place as it comes into view. Afterwards it is plain text again. */
export function TextReveal({ children, as = "p", by = "words", delay = 0, className }: TextRevealProps) {
  const root = useRef<HTMLParagraphElement>(null);
  useArrival(root, () => {
    const split = SplitText.create(root.current, { type: by, aria: "none" });
    const parts = split[by];
    gsap.from(parts, {
      yPercent: 60,
      opacity: 0,
      duration: 0.6,
      delay,
      ease: "power3.out",
      // However long the text is, all of it has begun within half a second.
      stagger: Math.min(0.08, 0.5 / parts.length),
      onComplete: () => split.revert(),
    });
  }, [children, by, delay]);
  const Tag = as as "p";
  return <Tag ref={root} className={className}>{children}</Tag>;
}

"use client";

import { Avatar as Base } from "@base-ui/react/avatar";
import { Children, type ReactNode } from "react";
import { cn } from "@/registry/lib/cn";

const sizes = { sm: "size-7 text-xs", md: "size-10 text-sm", lg: "size-14 text-lg" };

export type AvatarProps = {
  /** Read out by screen readers. Its first letters stand in until a picture loads, or if it can't. */
  name: string;
  src?: string;
  size?: keyof typeof sizes;
  /** For when the name is written right beside it, so it isn't read out twice. */
  decorative?: boolean;
  className?: string;
};

/** The first letters of the first and last word. */
function initials(name: string) {
  const words = name.trim().split(/\s+/);
  const letters = words.length > 1 ? [words[0], words.at(-1)!] : words;
  return letters.map((word) => Array.from(word)[0] ?? "").join("").toUpperCase();
}

export function Avatar({ name, src, size = "md", decorative = false, className }: AvatarProps) {
  return (
    <Base.Root
      {...(decorative ? { "aria-hidden": true } : { role: "img", "aria-label": name })}
      className={cn("inline-grid shrink-0 place-items-center overflow-hidden rounded-full bg-cr-soft align-middle font-semibold text-cr-on-soft select-none", sizes[size], className)}
    >
      {src && <Base.Image src={src} alt="" className="size-full object-cover" />}
      <Base.Fallback>{initials(name)}</Base.Fallback>
    </Base.Root>
  );
}

/** Avatars that overlap. Past `max`, a number stands for the rest. */
export function AvatarGroup({ children, max = 4, size = "md", className }: { children: ReactNode; max?: number; size?: keyof typeof sizes; className?: string }) {
  const all = Children.toArray(children);
  const shown = all.length > max ? all.slice(0, max - 1) : all;
  const rest = all.length - shown.length;
  return (
    <ul className={cn("flex w-fit [&>li+li]:-ms-2 [&>li]:rounded-full [&>li]:border-2 [&>li]:border-cr-canvas", className)}>
      {shown.map((child, index) => <li key={index} className="flex">{child}</li>)}
      {rest > 0 && (
        <li className={cn("grid place-items-center bg-cr-subtle font-semibold text-cr-ink tabular-nums box-content", sizes[size])}>
          <span aria-hidden>+{rest}</span>
          <span className="sr-only">and {rest} more</span>
        </li>
      )}
    </ul>
  );
}

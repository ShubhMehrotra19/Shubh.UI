import type { ComponentProps } from "react";
import { cn } from "@/registry/lib/cn";

const tones = {
  neutral: "bg-cr-subtle text-cr-ink",
  soft: "bg-cr-soft text-cr-on-soft",
  gold: "bg-cr-gold text-cr-on-gold",
  danger: "bg-cr-danger text-cr-on-danger",
};

export type BadgeProps = ComponentProps<"span"> & {
  /** Color is a second signal: the word has to say it too. */
  tone?: keyof typeof tones;
};

/** One or two words about the thing beside it. */
export function Badge({ tone = "neutral", className, ...props }: BadgeProps) {
  return (
    <span
      {...props}
      className={cn(
        "inline-block max-w-full truncate rounded-cr border border-transparent px-2 py-0.5 align-middle text-xs font-semibold",
        tones[tone],
        className
      )}
    />
  );
}

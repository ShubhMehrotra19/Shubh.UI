import type { ReactNode } from "react";
import { cn } from "@/registry/lib/cn";

export type QuoteProps = {
  /** The words alone. The quote marks are added. */
  children: ReactNode;
  /** Who said it. */
  by: string;
  /** What makes them worth hearing, such as a job or a book. */
  about?: string;
  /** Where it can be read in full. */
  href?: string;
  /** Such as an `Avatar` with `decorative`. */
  picture?: ReactNode;
  className?: string;
};

/** Someone's own words. The opening mark hangs outside, so the text keeps a straight edge. */
export function Quote({ children, by, about, href, picture, className }: QuoteProps) {
  return (
    <figure className={cn("w-full min-w-0 wrap-anywhere text-cr-ink", className)}>
      <blockquote cite={href} className="relative text-2xl leading-snug font-medium tracking-tight text-pretty before:absolute before:end-full before:content-['“'] after:content-['”']">
        {children}
      </blockquote>
      <figcaption className="mt-5 flex items-center gap-3 text-sm">
        {picture}
        <span className="min-w-0">
          {href ? <a href={href} className="cr-focus rounded-cr font-semibold underline underline-offset-4">{by}</a> : <span className="font-semibold">{by}</span>}
          {about && <span className="block text-cr-muted">{about}</span>}
        </span>
      </figcaption>
    </figure>
  );
}

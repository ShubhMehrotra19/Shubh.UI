import type { ReactNode } from "react";
import { cn } from "@/registry/lib/cn";

export type DescriptionListProps = {
  items: { term: string; detail: ReactNode }[];
  className?: string;
};

/** Facts about one thing: a name on the left, its value on the right. */
export function DescriptionList({ items, className }: DescriptionListProps) {
  return (
    <dl className={cn("@container w-full min-w-0 divide-y divide-cr-line border-y border-cr-line text-sm text-cr-ink", className)}>
      {items.map(({ term, detail }, index) => (
        <div key={index} className="grid gap-x-6 gap-y-0.5 py-3 @md:grid-cols-[10rem_minmax(0,1fr)]">
          <dt className="wrap-anywhere text-cr-muted">{term}</dt>
          <dd className="min-w-0 wrap-anywhere">{detail}</dd>
        </div>
      ))}
    </dl>
  );
}

import type { ReactNode } from "react";
import { cn } from "@/registry/lib/cn";

export type EmptyStateProps = {
  /** Say what will be here: "No invoices yet". */
  title: string;
  /** How to get the first one. */
  description?: string;
  icon?: ReactNode;
  /** The heading level that fits the page around it. */
  level?: 2 | 3 | 4 | 5 | 6;
  /** The button that makes the first one. */
  children?: ReactNode;
  className?: string;
};

/** Fills the place of a list that has nothing in it. */
export function EmptyState({ title, description, icon, level = 3, children, className }: EmptyStateProps) {
  const Heading = `h${level}` as const;
  return (
    <div className={cn("flex w-full min-w-0 flex-col items-center rounded-cr border border-dashed border-cr-control px-6 py-12 text-center text-sm wrap-anywhere text-cr-ink", className)}>
      {icon && <div className="mb-4 text-cr-muted [&_svg]:size-8">{icon}</div>}
      <Heading className="text-base font-semibold">{title}</Heading>
      {description && <p className="mt-1 max-w-sm leading-relaxed text-cr-muted">{description}</p>}
      {children && <div className="mt-5 flex flex-wrap justify-center gap-3">{children}</div>}
    </div>
  );
}

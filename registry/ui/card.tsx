import type { ComponentProps, ReactNode } from "react";
import { cn } from "@/registry/lib/cn";

export type CardProps = Omit<ComponentProps<"article">, "title"> & {
  title?: string;
  description?: string;
  /** The heading level that fits the page around it. */
  level?: 2 | 3 | 4 | 5 | 6;
  /** A picture across the top. Give it an `alt`. */
  media?: ReactNode;
  /** One control beside the title, such as a menu. */
  action?: ReactNode;
  /** Buttons or details at the bottom, always in line with the cards beside it. */
  footer?: ReactNode;
};

/** One thing among several like it. Never put a card in a card. */
export function Card({ title, description, level = 3, media, action, footer, className, children, ...props }: CardProps) {
  const Heading = `h${level}` as const;
  return (
    <article {...props} className={cn("flex min-w-0 flex-col overflow-hidden rounded-cr border border-cr-line bg-cr-surface text-sm wrap-anywhere text-cr-ink", className)}>
      {media && <div className="[&>*]:block [&>*]:w-full [&>img]:object-cover">{media}</div>}
      <div className="flex flex-1 flex-col gap-4 p-5">
        {(title || description || action) && (
          <div className="flex items-start justify-between gap-4">
            <div className="min-w-0">
              {title && <Heading className="text-base leading-snug font-semibold">{title}</Heading>}
              {description && <p className={cn("leading-relaxed text-cr-muted", title && "mt-1")}>{description}</p>}
            </div>
            {action && <div className="-mt-1 -mr-1 shrink-0">{action}</div>}
          </div>
        )}
        {children}
        {footer && <div className="mt-auto flex flex-wrap items-center gap-3">{footer}</div>}
      </div>
    </article>
  );
}

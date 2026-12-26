"use client";

import type { MouseEvent } from "react";
import { cn } from "@/registry/lib/cn";
import { Icon } from "@/registry/lib/icons";

export type PaginationProps = {
  /** The page in view, counted from 1. */
  page: number;
  /** How many pages there are. */
  count: number;
  /** With `href` too, a plain click calls this and doesn't load a page. Call your router here. */
  onPageChange?: (page: number) => void;
  /** Makes each number a link. `{page}` becomes the number, as in `?page={page}`. */
  href?: string;
  "aria-label"?: string;
  className?: string;
};

/** The first, the last and the pages around this one. A gap is always worth at least two pages. */
function numbersFor(page: number, count: number) {
  if (count <= 7) return Array.from({ length: count }, (_, index) => index + 1);
  const start = Math.max(2, Math.min(page - 1, count - 4));
  const end = Math.min(count - 1, Math.max(page + 1, 5));
  const from = start <= 3 ? 2 : start;
  const to = end >= count - 2 ? count - 1 : end;
  const middle = Array.from({ length: to - from + 1 }, (_, index) => from + index);
  return [1, ...(from > 2 ? [null] : []), ...middle, ...(to < count - 1 ? [null] : []), count];
}

const cell =
  "cr-focus inline-flex h-9 min-w-9 cursor-pointer items-center justify-center gap-1.5 rounded-cr px-2 text-sm font-medium tabular-nums text-cr-ink hover:bg-cr-subtle aria-disabled:cursor-not-allowed aria-disabled:opacity-40 aria-[current=page]:bg-cr-soft aria-[current=page]:text-cr-on-soft pointer-coarse:h-11 pointer-coarse:min-w-11 forced-colors:aria-[current=page]:border";

/** Every number where there is room, and "4 of 12" between the arrows where there isn't. */
export function Pagination({ page, count, onPageChange, href, "aria-label": name = "Pages", className }: PaginationProps) {
  function part(target: number, content: React.ReactNode, label: string) {
    const blocked = target < 1 || target > count;
    const shared = { "aria-label": label, className: cell };
    if (href) {
      const handleClick = (event: MouseEvent) => {
        // With a handler, plain clicks stay on the page. Opening in a new tab still works.
        if (!onPageChange || event.metaKey || event.ctrlKey || event.shiftKey || event.button !== 0) return;
        event.preventDefault();
        onPageChange(target);
      };
      // Still a link at the ends, only without an address, so the keyboard doesn't lose its place.
      if (blocked) return <a {...shared} role="link" aria-disabled tabIndex={0}>{content}</a>;
      return <a {...shared} href={href.replaceAll("{page}", String(target))} aria-current={target === page ? "page" : undefined} onClick={handleClick}>{content}</a>;
    }
    return (
      <button {...shared} type="button" aria-disabled={blocked || undefined} aria-current={target === page ? "page" : undefined} onClick={() => blocked || onPageChange?.(target)}>
        {content}
      </button>
    );
  }

  return (
    <nav aria-label={name} className={cn("@container w-full min-w-0", className)}>
      <ul className="flex flex-wrap items-center gap-1">
        <li>{part(page - 1, <Icon name="left" className="rtl:-scale-x-100" />, "Previous page")}</li>
        <li className="px-2 text-sm tabular-nums text-cr-ink @md:hidden">{page} of {count}</li>
        {numbersFor(page, count).map((number, index) =>
          number === null
            ? <li key={`gap-${index}`} aria-hidden className="hidden h-9 w-6 place-items-center text-cr-muted @md:grid"><Icon name="more" /></li>
            : <li key={number} className="hidden @md:block">{part(number, number, `Page ${number}`)}</li>
        )}
        <li>{part(page + 1, <Icon name="right" className="rtl:-scale-x-100" />, "Next page")}</li>
      </ul>
    </nav>
  );
}

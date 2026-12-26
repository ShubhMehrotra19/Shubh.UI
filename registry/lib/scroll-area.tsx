"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { cn } from "@/registry/lib/cn";

/** Scrolls when its content doesn't fit, and can then be reached and read with the keyboard. */
export function ScrollArea({
  label,
  fit = false,
  className,
  children,
}: {
  label: string;
  /** Let the content be wider than the area, as a table can be. */
  fit?: boolean;
  className?: string;
  children: ReactNode;
}) {
  const outer = useRef<HTMLDivElement>(null);
  const inner = useRef<HTMLDivElement>(null);
  const [scrolls, setScrolls] = useState(false);

  useEffect(() => {
    const [box, content] = [outer.current, inner.current];
    if (!box || !content || typeof ResizeObserver === "undefined") return;
    const observer = new ResizeObserver(() =>
      setScrolls(box.scrollHeight > box.clientHeight || box.scrollWidth > box.clientWidth)
    );
    observer.observe(box);
    observer.observe(content);
    return () => observer.disconnect();
  }, []);

  return (
    <div
      ref={outer}
      {...(scrolls && { role: "region", "aria-label": label, tabIndex: 0 })}
      className={cn("cr-focus min-h-0 overflow-auto rounded-cr focus-visible:-outline-offset-2", className)}
    >
      <div ref={inner} className={fit ? "min-w-fit" : undefined}>{children}</div>
    </div>
  );
}

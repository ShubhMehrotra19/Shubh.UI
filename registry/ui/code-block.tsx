"use client";

import type { ReactNode } from "react";
import { cn } from "@/registry/lib/cn";
import { ScrollArea } from "@/registry/lib/scroll-area";
import { CopyButton } from "@/registry/ui/copy-button";

export type CodeBlockProps = {
  code: string;
  /** A file name, or what the code does. */
  title: string;
  lineNumbers?: boolean;
  /** The same code with colors, made by a highlighter of your choice. */
  children?: ReactNode;
  className?: string;
};

/** Code to read and copy. */
export function CodeBlock({ code, title, lineNumbers = false, children, className }: CodeBlockProps) {
  const text = code.replace(/\n+$/, "");
  return (
    <figure className={cn("w-full min-w-0 overflow-hidden rounded-cr border border-cr-line bg-cr-surface text-cr-ink", className)}>
      <figcaption className="flex items-center justify-between gap-4 border-b border-cr-line py-1.5 ps-4 pe-1.5 text-sm">
        <span className="min-w-0 truncate font-medium">{title}</span>
        <CopyButton text={text} variant="ghost" />
      </figcaption>
      <ScrollArea fit label={title} className="max-h-112">
        <div className="flex p-4 font-mono text-[0.8125rem] leading-relaxed slashed-zero">
          {lineNumbers && (
            <pre aria-hidden className="pe-4 text-end text-cr-muted select-none">{text.split("\n").map((_, index) => index + 1).join("\n")}</pre>
          )}
          <pre className="flex-1"><code>{children ?? text}</code></pre>
        </div>
      </ScrollArea>
    </figure>
  );
}

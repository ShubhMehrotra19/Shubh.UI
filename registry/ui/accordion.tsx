"use client";

import { Accordion as Base } from "@base-ui/react/accordion";
import type { ComponentProps, ReactNode } from "react";
import { cn } from "@/registry/lib/cn";
import { Icon } from "@/registry/lib/icons";

export type AccordionProps = Omit<ComponentProps<typeof Base.Root>, "className" | "orientation"> & {
  className?: string;
};

/** Opens one section at a time. Add `multiple` to let several stay open. */
export function Accordion({ className, ...props }: AccordionProps) {
  return <Base.Root {...props} className={cn("w-full min-w-0 divide-y divide-cr-line border-y border-cr-line", className)} />;
}

export type AccordionItemProps = Omit<ComponentProps<typeof Base.Item>, "className" | "title"> & {
  title: string;
  /** The heading level that fits the page around it. */
  level?: 2 | 3 | 4 | 5 | 6;
  className?: string;
  children: ReactNode;
};

export function AccordionItem({ title, level = 3, className, children, ...props }: AccordionItemProps) {
  const Heading = `h${level}` as const;
  return (
    <Base.Item {...props} className={cn("min-w-0", className)}>
      <Base.Header render={<Heading />}>
        <Base.Trigger className="group cr-focus flex w-full cursor-pointer items-center justify-between gap-4 rounded-cr py-4 text-left text-base font-semibold wrap-anywhere text-cr-ink data-disabled:cursor-not-allowed data-disabled:opacity-50">
          <span className="min-w-0">{title}</span>
          <Icon name="down" className="text-cr-muted transition-transform duration-200 group-data-panel-open:rotate-180 motion-reduce:transition-none" />
        </Base.Trigger>
      </Base.Header>
      <Base.Panel className="text-sm leading-relaxed wrap-anywhere text-cr-muted transition-opacity duration-200 data-ending-style:opacity-0 data-ending-style:duration-0 data-starting-style:opacity-0 motion-reduce:transition-none">
        <div className="pr-8 pb-5">{children}</div>
      </Base.Panel>
    </Base.Item>
  );
}

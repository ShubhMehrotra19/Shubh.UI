"use client";

import { Menu as Base } from "@base-ui/react/menu";
import type { ComponentProps, ReactNode } from "react";
import { cn } from "@/registry/lib/cn";
import { Icon } from "@/registry/lib/icons";
import { option, popup, type Container } from "@/registry/lib/popup";

export const Menu = Base.Root;
export const MenuTrigger = Base.Trigger;

type Styled<T extends React.ElementType> = Omit<ComponentProps<T>, "className"> & { className?: string };

export type MenuContentProps = {
  children: ReactNode;
  side?: "top" | "right" | "bottom" | "left" | "inline-start" | "inline-end";
  align?: "start" | "center" | "end";
  className?: string;
  container?: Container;
};

export function MenuContent({ children, side = "bottom", align = "start", className, container }: MenuContentProps) {
  return (
    <Base.Portal container={container}>
      <Base.Positioner side={side} align={align} sideOffset={4} collisionPadding={8} className="z-50 outline-none">
        <Base.Popup className={cn(popup, "max-h-(--available-height) max-w-[min(20rem,var(--available-width))] min-w-44 overflow-y-auto p-1", className)}>
          {children}
        </Base.Popup>
      </Base.Positioner>
    </Base.Portal>
  );
}

export type MenuItemProps = Styled<typeof Base.Item> & {
  /** Marks an action that deletes something. Put it last. */
  tone?: "neutral" | "danger";
};

export function MenuItem({ tone = "neutral", className, ...props }: MenuItemProps) {
  return <Base.Item {...props} className={cn(option, tone === "danger" && "text-cr-danger data-highlighted:text-cr-danger", className)} />;
}

/** An item that goes to another page. */
export function MenuLink({ className, ...props }: Styled<typeof Base.LinkItem>) {
  return <Base.LinkItem {...props} className={cn(option, className)} />;
}

export function MenuGroup({ label, children }: { label: string; children: ReactNode }) {
  return (
    <Base.Group>
      <Base.GroupLabel className="px-2.5 pt-2 pb-1 text-xs font-semibold text-cr-muted">{label}</Base.GroupLabel>
      {children}
    </Base.Group>
  );
}

export function MenuSeparator() {
  return <Base.Separator className="mx-2.5 my-1 h-px bg-cr-line" />;
}

/** An item that can be turned on and off. The menu stays open. */
export function MenuCheckboxItem({ className, children, ...props }: Styled<typeof Base.CheckboxItem>) {
  return (
    <Base.CheckboxItem {...props} className={cn(option, className)}>
      <span className="grid size-4 shrink-0 place-items-center">
        <Base.CheckboxItemIndicator><Icon name="check" /></Base.CheckboxItemIndicator>
      </span>
      {children}
    </Base.CheckboxItem>
  );
}

/** An item that opens a further menu beside it. One level is enough. */
export function MenuSub({ label, disabled, children, container }: { label: string; disabled?: boolean; children: ReactNode; container?: Container }) {
  return (
    <Base.SubmenuRoot disabled={disabled}>
      <Base.SubmenuTrigger className={cn(option, "justify-between data-popup-open:bg-cr-soft data-popup-open:text-cr-on-soft")}>
        {label}
        <Icon name="right" className="rtl:-scale-x-100" />
      </Base.SubmenuTrigger>
      <MenuContent side="inline-end" container={container}>{children}</MenuContent>
    </Base.SubmenuRoot>
  );
}

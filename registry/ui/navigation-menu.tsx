"use client";

import { NavigationMenu as Base } from "@base-ui/react/navigation-menu";
import type { ComponentProps, ReactElement, ReactNode } from "react";
import { cn } from "@/registry/lib/cn";
import { Icon } from "@/registry/lib/icons";
import { popup, type Container } from "@/registry/lib/popup";

const item =
  "cr-focus inline-flex h-10 cursor-pointer items-center gap-1.5 rounded-cr px-3 text-sm font-medium whitespace-nowrap text-cr-ink hover:bg-cr-subtle data-active:underline data-active:underline-offset-4 data-popup-open:bg-cr-subtle pointer-coarse:h-11";

export type NavigationMenuProps = Omit<ComponentProps<typeof Base.Root>, "className" | "orientation"> & {
  /** Tells this navigation from others on the page. */
  "aria-label": string;
  className?: string;
  container?: Container;
};

/** The main links of a site, some of which open a panel of further links. */
export function NavigationMenu({ children, className, container, ...props }: NavigationMenuProps) {
  return (
    <Base.Root {...props} className={cn("min-w-0", className)}>
      <Base.List className="flex flex-wrap gap-1">{children}</Base.List>
      <Base.Portal container={container}>
        <Base.Positioner sideOffset={6} align="start" collisionPadding={8} className="z-50 h-(--positioner-height) w-(--positioner-width) max-w-(--available-width)">
          <Base.Popup className={cn(popup, "h-(--popup-height) w-(--popup-width)")}>
            <Base.Viewport className="relative size-full overflow-hidden" />
          </Base.Popup>
        </Base.Positioner>
      </Base.Portal>
    </Base.Root>
  );
}

/** A word on the bar. With `href` it is a link; with children it opens them in a panel. */
export function NavigationMenuItem({
  label,
  href,
  active,
  render,
  children,
}: {
  label: string;
  /** Not used with children. Give that page a link in the panel. */
  href?: string;
  /** Marks the page someone is on. */
  active?: boolean;
  /** Your router's link, such as `<Link href="/" />`. */
  render?: ReactElement;
  children?: ReactNode;
}) {
  return (
    <Base.Item>
      {children ? (
        <>
          <Base.Trigger className={item}>
            {label}
            <Base.Icon className="transition-transform duration-200 data-popup-open:rotate-180 motion-reduce:transition-none"><Icon name="down" /></Base.Icon>
          </Base.Trigger>
          <Base.Content className="w-[calc(100vw-2rem)] p-2 sm:w-max sm:max-w-xl">
            <ul className="grid gap-1 sm:grid-cols-2">{children}</ul>
          </Base.Content>
        </>
      ) : (
        <Base.Link href={href} active={active} render={render} className={item}>{label}</Base.Link>
      )}
    </Base.Item>
  );
}

/** One link in a panel. */
export function NavigationMenuLink({ title, description, className, ...props }: Omit<ComponentProps<typeof Base.Link>, "className" | "title"> & { title: string; description?: string; className?: string }) {
  return (
    <li className="min-w-0">
      <Base.Link {...props} className={cn("cr-focus block rounded-cr px-3 py-2.5 text-sm wrap-anywhere hover:bg-cr-subtle sm:w-64", className)}>
        <span className="block font-semibold">{title}</span>
        {description && <span className="mt-0.5 block text-cr-muted">{description}</span>}
      </Base.Link>
    </li>
  );
}

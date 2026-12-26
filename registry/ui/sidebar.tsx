import type { ComponentProps, ReactElement, ReactNode } from "react";
import { cloneElement } from "react";
import { cn } from "@/registry/lib/cn";

export type SidebarProps = ComponentProps<"nav"> & {
  /** Tells this navigation from others on the page. */
  "aria-label": string;
  /** Stays at the top, such as a logo. */
  header?: ReactNode;
  /** Stays at the bottom, such as an account menu. */
  footer?: ReactNode;
};

/** Navigation down the side of an app. On a phone, put it in a `Drawer`. */
export function Sidebar({ header, footer, className, children, ...props }: SidebarProps) {
  return (
    <nav {...props} className={cn("flex h-full w-64 max-w-full min-w-0 flex-col border-e border-cr-line bg-cr-canvas text-cr-ink", className)}>
      {header && <div className="p-4 pb-2">{header}</div>}
      <div className="flex min-h-0 flex-1 flex-col gap-5 overflow-y-auto p-2">{children}</div>
      {footer && <div className="border-t border-cr-line p-2">{footer}</div>}
    </nav>
  );
}

export function SidebarGroup({ label, children }: { label?: string; children: ReactNode }) {
  return (
    <div>
      {label && <p className="px-3 pb-1 text-xs font-semibold text-cr-muted">{label}</p>}
      <ul className="flex flex-col gap-0.5">{children}</ul>
    </div>
  );
}

export type SidebarLinkProps = Omit<ComponentProps<"a">, "children"> & {
  label: string;
  /** Marks the page someone is on. */
  active?: boolean;
  icon?: ReactNode;
  /** A short word or number at the end, such as how many are new. */
  detail?: ReactNode;
  /** Your router's link, such as `<Link href="/" />`. */
  render?: ReactElement<ComponentProps<"a">>;
};

export function SidebarLink({ label, active, icon, detail, render = <a />, className, ...props }: SidebarLinkProps) {
  return (
    <li>
      {cloneElement(render, {
        ...props,
        "aria-current": active ? "page" : undefined,
        className: cn(
          "cr-focus flex min-h-9 items-center gap-2.5 rounded-cr px-3 py-1.5 text-sm font-medium text-cr-muted hover:bg-cr-subtle hover:text-cr-ink aria-[current=page]:bg-cr-soft aria-[current=page]:text-cr-on-soft pointer-coarse:min-h-11 forced-colors:aria-[current=page]:border [&_svg]:shrink-0",
          className
        ),
        children: (
          <>
            {icon}
            <span className="min-w-0 flex-1 wrap-anywhere">{label}</span>
            {detail !== undefined && <span className="shrink-0 text-xs tabular-nums">{detail}</span>}
          </>
        ),
      })}
    </li>
  );
}

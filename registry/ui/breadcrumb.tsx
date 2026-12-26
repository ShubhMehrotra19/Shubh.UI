import { cloneElement, type ReactElement } from "react";
import { cn } from "@/registry/lib/cn";
import { Icon } from "@/registry/lib/icons";

export type BreadcrumbProps = {
  /** From the top page down. The last one is the page itself and needs no address. */
  items: { label: string; href?: string }[];
  /** Your router's link, such as `<Link href="" />`. */
  link?: ReactElement<{ href?: string; className?: string; children?: React.ReactNode }>;
  "aria-label"?: string;
  className?: string;
};

/** Where this page sits, with a way back to each level above it. */
export function Breadcrumb({ items, link = <a />, "aria-label": name = "Breadcrumb", className }: BreadcrumbProps) {
  return (
    <nav aria-label={name} className={className}>
      <ol className="flex flex-wrap items-center gap-x-1.5 gap-y-1 text-sm text-cr-muted">
        {items.map(({ label, href }, index) => (
          <li key={index} className="flex min-w-0 items-center gap-1.5">
            {index > 0 && <Icon name="right" className="size-3.5 rtl:-scale-x-100" />}
            {href && index < items.length - 1 ? (
              cloneElement(link, {
                href,
                className: cn("cr-focus rounded-cr underline-offset-4 wrap-anywhere hover:text-cr-ink hover:underline pointer-coarse:py-2.5", link.props.className),
                children: label,
              })
            ) : (
              <span aria-current={index === items.length - 1 ? "page" : undefined} className={cn("wrap-anywhere", index === items.length - 1 && "font-medium text-cr-ink")}>{label}</span>
            )}
          </li>
        ))}
      </ol>
    </nav>
  );
}

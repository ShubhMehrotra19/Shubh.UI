import type { ComponentProps } from "react";
import { cn } from "@/registry/lib/cn";

const paths = {
  check: "m3.5 8.5 3 3 6-7",
  minus: "M4 8h8",
  close: "m4 4 8 8m0-8-8 8",
  down: "m4 6 4 4 4-4",
  left: "m10 4-4 4 4 4",
  right: "m6 4 4 4-4 4",
  first: "m11 4-4 4 4 4M5 4v8",
  last: "m5 4 4 4-4 4m6-8v8",
  sort: "m5 6 3-3 3 3M5 10l3 3 3-3",
  up: "M8 13V3M4 7l4-4 4 4",
  search: "M11 11l3 3M12 7A5 5 0 1 1 2 7a5 5 0 0 1 10 0Z",
  calendar: "M2.5 4.5h11v9h-11zM2.5 7.5h11M5.5 2.5v3m5-3v3",
  upload: "M8 10.5v-8m-3 3 3-3 3 3M2.5 10.5v3h11v-3",
  alert: "M8 4v5m0 2.75v.01",
};

/** The few icons the components need. They sit beside words, or in a button with its own name. */
export function Icon({ name, className, ...props }: ComponentProps<"svg"> & { name: keyof typeof paths }) {
  return (
    <svg
      aria-hidden
      viewBox="0 0 16 16"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.75"
      strokeLinecap="round"
      strokeLinejoin="round"
      {...props}
      className={cn("size-4 shrink-0", className)}
    >
      <path d={paths[name]} />
    </svg>
  );
}

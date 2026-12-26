import type { ComponentProps } from "react";
import type { Popover } from "@base-ui/react/popover";

/** Where to draw something that opens. Pass a part of the page that has its own `.dark` to match it. */
export type Container = ComponentProps<typeof Popover.Portal>["container"];

/** One choice in a select, combobox or radio group. */
export type Option = { value: string; label: string; hint?: string; disabled?: boolean };

/** The look of anything that opens next to its button. */
export const popup =
  "max-w-(--available-width) origin-(--transform-origin) rounded-cr border border-cr-line bg-cr-surface text-cr-ink shadow-cr-float transition-[opacity,scale] duration-150 ease-out outline-none data-ending-style:scale-[0.98] data-ending-style:opacity-0 data-starting-style:scale-[0.98] data-starting-style:opacity-0 motion-reduce:transition-none";

/** The look of one row in a list of choices. */
export const option =
  "flex min-h-9 cursor-pointer items-center gap-2.5 rounded-cr px-2.5 py-1.5 text-sm wrap-anywhere outline-none select-none data-disabled:cursor-not-allowed data-disabled:opacity-50 data-highlighted:bg-cr-soft data-highlighted:text-cr-on-soft pointer-coarse:min-h-11 forced-colors:data-highlighted:forced-color-adjust-none forced-colors:data-highlighted:bg-[Highlight] forced-colors:data-highlighted:text-[HighlightText] forced-colors:data-highlighted:[&_*]:text-[HighlightText]";

"use client";

import { Switch as Base } from "@base-ui/react/switch";
import { useId, type ComponentProps } from "react";
import { cn } from "@/registry/lib/cn";
import { useFormReset } from "@/registry/lib/use-form-reset";

export type SwitchProps = Omit<ComponentProps<typeof Base.Root>, "className"> & {
  label: string;
  className?: string;
};

/** The knob is a moon: a crescent when off, full when on. */
export function Switch({ label, className, ...props }: SwitchProps) {
  const labelId = useId();
  const reset = useFormReset(labelId);
  return (
    <label
      id={labelId}
      className={cn(
        "flex w-fit cursor-pointer items-center gap-3 text-sm font-medium text-cr-ink has-data-disabled:cursor-not-allowed has-data-disabled:opacity-50 pointer-coarse:min-h-11",
        className
      )}
    >
      <Base.Root
        {...props}
        key={reset}
        className="group cr-focus relative h-6 w-11 shrink-0 rounded-full bg-cr-control p-0.5 data-checked:bg-cr-primary forced-colors:border forced-colors:border-[ButtonText] forced-colors:bg-[Canvas] forced-colors:p-px forced-colors:forced-color-adjust-none forced-colors:data-checked:bg-[Highlight]"
      >
        <Base.Thumb className="relative block size-5 overflow-hidden rounded-full bg-cr-on-primary transition-transform duration-200 ease-out data-checked:translate-x-5 data-checked:bg-cr-gold forced-colors:bg-[ButtonText] forced-colors:data-checked:bg-[HighlightText] motion-reduce:transition-none">
          <span className="absolute inset-0 -translate-y-[12%] translate-x-[32%] rounded-full bg-cr-control transition-transform duration-200 ease-out group-data-checked:-translate-y-[40%] group-data-checked:translate-x-[110%] group-data-checked:bg-cr-primary forced-colors:bg-[Canvas] forced-colors:group-data-checked:bg-[Highlight] motion-reduce:transition-none" />
        </Base.Thumb>
      </Base.Root>
      {label}
    </label>
  );
}

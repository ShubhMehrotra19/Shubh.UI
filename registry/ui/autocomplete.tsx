"use client";

import { Autocomplete as Base } from "@base-ui/react/autocomplete";
import { useState } from "react";
import { cn } from "@/registry/lib/cn";
import { control, Field, useField, type FieldProps } from "@/registry/lib/field";
import { option, popup, type Container } from "@/registry/lib/popup";
import { useFormReset } from "@/registry/lib/use-form-reset";
import { useOwnValue } from "@/registry/lib/use-own-value";

export type AutocompleteProps = FieldProps & {
  suggestions: string[];
  value?: string;
  defaultValue?: string;
  /** Runs on every letter and when a suggestion is taken. */
  onValueChange?: (value: string) => void;
  placeholder?: string;
  name?: string;
  required?: boolean;
  disabled?: boolean;
  id?: string;
  className?: string;
  container?: Container;
};

/** "sao" finds "São Paulo". */
const plain = (text: string) => text.normalize("NFD").replace(/\p{Diacritic}/gu, "").toLowerCase();

/** Suggests while typing, and takes anything that is typed. */
export function Autocomplete({ label, hint, error, suggestions, value, defaultValue, onValueChange, placeholder, id, className, container, ...props }: AutocompleteProps) {
  const field = useField({ id, hint, error });
  const [text, setOwn] = useOwnValue(value, defaultValue ?? "");
  const [open, setOpen] = useState(false);
  const reset = useFormReset(field.id, () => setOwn(defaultValue ?? ""));
  const matches = suggestions.filter((item) => plain(item).includes(plain(text?.trim() ?? "")));
  return (
    <Field id={field.id} label={label} hint={hint} error={error}>
      <Base.Root
        key={reset}
        {...props}
        items={matches}
        filter={null}
        value={text ?? ""}
        onValueChange={(next) => {
          setOwn(next);
          onValueChange?.(next);
        }}
        // Never open with nothing in it: the rest of the page is hidden from screen readers meanwhile.
        open={open && matches.length > 0}
        onOpenChange={setOpen}
      >
        <Base.Input
          {...field.control}
          id={field.id}
          placeholder={placeholder}
          className={cn(control, "h-10 pointer-coarse:h-11", className)}
        />
        <Base.Portal container={container}>
          <Base.Positioner sideOffset={4} className="z-50 outline-none">
            <Base.Popup className={cn(popup, "w-(--anchor-width)")}>
              <Base.List aria-label={label} className="max-h-[min(20rem,var(--available-height))] scroll-py-1 overflow-y-auto overscroll-contain p-1 outline-none">
                {(item: string) => <Base.Item key={item} value={item} className={option}>{item}</Base.Item>}
              </Base.List>
            </Base.Popup>
          </Base.Positioner>
        </Base.Portal>
      </Base.Root>
    </Field>
  );
}

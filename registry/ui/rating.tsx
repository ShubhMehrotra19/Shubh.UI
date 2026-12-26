"use client";

import { useState } from "react";
import { cn } from "@/registry/lib/cn";
import { Field, useField, type FieldProps } from "@/registry/lib/field";
import { Icon } from "@/registry/lib/icons";
import { useFormReset } from "@/registry/lib/use-form-reset";
import { useOwnValue } from "@/registry/lib/use-own-value";

export type RatingProps = FieldProps & {
  value?: number;
  defaultValue?: number;
  onValueChange?: (value: number) => void;
  /** How many stars there are. */
  max?: number;
  name?: string;
  required?: boolean;
  disabled?: boolean;
  id?: string;
  className?: string;
};

/** Stars to choose from. To show a rating that can't be changed, use `Stars`. */
export function Rating({ label, hint, error, value, defaultValue, onValueChange, max = 5, name, required, disabled, id, className }: RatingProps) {
  const field = useField({ id, hint, error });
  const [current, setOwn] = useOwnValue(value, defaultValue ?? null);
  const [pointed, setPointed] = useState<number | null>(null);
  useFormReset(field.labelId, () => setOwn(defaultValue ?? null));
  const lit = pointed ?? current ?? 0;
  return (
    <Field group id={field.id} label={label} hint={hint} error={error} className={className}>
      <div
        role="radiogroup"
        aria-labelledby={field.labelId}
        aria-describedby={field.control["aria-describedby"]}
        aria-invalid={field.control["aria-invalid"]}
        aria-required={required}
        onPointerLeave={() => setPointed(null)}
        className={cn("-ms-1 flex w-fit", disabled && "opacity-50")}
      >
        {Array.from({ length: max }, (_, index) => index + 1).map((star) => (
          <label
            key={star}
            onPointerEnter={(event) => event.pointerType === "mouse" && !disabled && setPointed(star)}
            className="grid size-9 cursor-pointer place-items-center rounded-cr has-disabled:cursor-not-allowed has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-cr-focus pointer-coarse:size-11"
          >
            <input
              type="radio"
              name={name ?? field.id}
              // Without a name it stays out of the form. The name above only ties the stars together.
              form={name || required ? undefined : `${field.id}-none`}
              value={star}
              checked={current === star}
              required={required}
              disabled={disabled}
              onChange={() => {
                setOwn(star);
                onValueChange?.(star);
              }}
              className="sr-only"
            />
            <span className="sr-only">{star} of {max}</span>
            <Icon name="star" strokeWidth="1.25" className={cn("size-6 text-cr-control", star <= lit && "fill-cr-gold")} />
          </label>
        ))}
      </div>
    </Field>
  );
}

/** A rating to read, such as 4.5 of 5. */
export function Stars({ value, max = 5, className }: { value: number; max?: number; className?: string }) {
  return (
    <span role="img" aria-label={`${value} of ${max} stars`} className={cn("relative inline-flex w-fit text-cr-control", className)}>
      {Array.from({ length: max }, (_, index) => <Icon key={index} name="star" strokeWidth="1.25" />)}
      <span className="absolute inset-0 flex text-cr-control" style={{ clipPath: `inset(0 ${100 - (Math.min(Math.max(value, 0), max) / max) * 100}% 0 0)` }}>
        {Array.from({ length: max }, (_, index) => <Icon key={index} name="star" strokeWidth="1.25" className="fill-cr-gold" />)}
      </span>
    </span>
  );
}

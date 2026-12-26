"use client";

import { OTPField as Base } from "@base-ui/react/otp-field";
import { cn } from "@/registry/lib/cn";
import { control, Field, useField, type FieldProps } from "@/registry/lib/field";

export type OtpInputProps = FieldProps & {
  length?: number;
  value?: string;
  defaultValue?: string;
  onValueChange?: (value: string) => void;
  /** Runs when every box is filled. */
  onValueComplete?: (value: string) => void;
  name?: string;
  required?: boolean;
  disabled?: boolean;
  id?: string;
  className?: string;
};

/** Boxes for a one-time code. A pasted or autofilled code fills them all. */
export function OtpInput({
  label,
  hint,
  error,
  length = 6,
  onValueChange,
  onValueComplete,
  id,
  className,
  ...props
}: OtpInputProps) {
  const field = useField({ id, hint, error });
  return (
    <Field id={field.id} label={label} hint={hint} error={error}>
      <Base.Root
        {...props}
        id={field.id}
        length={length}
        aria-describedby={field.control["aria-describedby"]}
        onValueChange={(value) => onValueChange?.(value)}
        onValueComplete={(value) => onValueComplete?.(value)}
        className={cn("flex w-full gap-2", className)}
      >
        {Array.from({ length }, (_, index) => (
          <Base.Input
            key={index}
            aria-label={index ? `Character ${index + 1} of ${length}` : undefined}
            aria-invalid={field.control["aria-invalid"]}
            className={cn(control, "h-12 max-w-11 flex-1 px-0 text-center text-lg font-semibold tabular-nums sm:text-lg")}
          />
        ))}
      </Base.Root>
    </Field>
  );
}

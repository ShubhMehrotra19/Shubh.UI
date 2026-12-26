"use client";

import { useEffect, useRef, useState, type ComponentProps } from "react";
import { cn } from "@/registry/lib/cn";
import { control, Field, useField, type FieldProps } from "@/registry/lib/field";
import { Icon } from "@/registry/lib/icons";

export type PasswordFieldProps = Omit<ComponentProps<"input">, "type" | "ref"> &
  FieldProps & {
    /** `new-password` when choosing one, so password managers offer to make it. */
    autoComplete?: "current-password" | "new-password";
  };

/** A password that can be shown while typing. It is hidden again when the form is sent. */
export function PasswordField({ label, hint, error, id, autoComplete = "current-password", className, ...props }: PasswordFieldProps) {
  const field = useField({ id, hint, error, describedBy: props["aria-describedby"] });
  const input = useRef<HTMLInputElement>(null);
  const [shown, setShown] = useState(false);

  useEffect(() => {
    // Hidden before sending, so the browser never remembers it as ordinary text.
    const form = input.current?.form;
    const hide = () => setShown(false);
    form?.addEventListener("submit", hide);
    form?.addEventListener("reset", hide);
    return () => {
      form?.removeEventListener("submit", hide);
      form?.removeEventListener("reset", hide);
    };
  }, []);

  return (
    <Field id={field.id} label={label} hint={hint} error={error}>
      <div className="relative">
        <input
          autoCapitalize="none"
          spellCheck={false}
          {...props}
          {...field.control}
          ref={input}
          id={field.id}
          type={shown ? "text" : "password"}
          autoComplete={autoComplete}
          className={cn(control, "h-10 pe-11 pointer-coarse:h-11 pointer-coarse:pe-12", className)}
        />
        <button
          type="button"
          aria-label={`Show ${label.toLowerCase()}`}
          aria-pressed={shown}
          disabled={props.disabled}
          onClick={() => setShown(!shown)}
          className="cr-focus absolute inset-y-0 end-0 grid w-10 cursor-pointer place-items-center rounded-cr text-cr-muted hover:text-cr-ink disabled:cursor-not-allowed disabled:opacity-50 pointer-coarse:w-11"
        >
          <Icon name={shown ? "hidden" : "eye"} />
        </button>
      </div>
    </Field>
  );
}

"use client";

import { useEffect, useEffectEvent, useRef, useState, type KeyboardEvent } from "react";
import { cn } from "@/registry/lib/cn";
import { control, Field, useField, type FieldProps } from "@/registry/lib/field";
import { Icon } from "@/registry/lib/icons";
import { useFormReset } from "@/registry/lib/use-form-reset";
import { useOwnValue } from "@/registry/lib/use-own-value";

export type TagInputProps = FieldProps & {
  value?: string[];
  defaultValue?: string[];
  onValueChange?: (value: string[]) => void;
  /** The most tags it takes. */
  max?: number;
  placeholder?: string;
  /** Sent once for each tag. */
  name?: string;
  disabled?: boolean;
  id?: string;
  className?: string;
};

/** Enter or a comma adds a tag. Backspace in an empty box takes the last one away. */
export function TagInput({ label, hint, error, value, defaultValue, onValueChange, max = Infinity, placeholder, name, disabled, id, className }: TagInputProps) {
  const field = useField({ id, hint, error });
  const input = useRef<HTMLInputElement>(null);
  const [own, setOwn] = useOwnValue(value, defaultValue ?? []);
  const [text, setText] = useState("");
  const [message, setMessage] = useState("");
  const tags = own ?? [];
  useFormReset(field.id, () => {
    setOwn(defaultValue ?? []);
    setText("");
  });

  function change(next: string[], said: string) {
    setOwn(next);
    onValueChange?.(next);
    setMessage(said);
  }

  /** Adds each part of the text, and keeps in the box whatever didn't fit. */
  function add(typed: string) {
    const fresh = [...new Set(typed.split(/[,\n]/).map((part) => part.trim()).filter(Boolean))].filter((part) => !tags.includes(part));
    const room = Math.max(0, max - tags.length);
    if (fresh.length > room) setMessage(`No more than ${max} tags.`);
    if (fresh.length > 0 && room > 0) change([...tags, ...fresh.slice(0, room)], fresh.length > room ? `No more than ${max} tags.` : `${fresh.join(", ")} added`);
    setText(fresh.length > 0 && room === 0 ? typed : fresh.slice(room).join(", "));
  }

  // Leaving the box adds what is in it. When a press elsewhere is the reason, that waits until
  // the button comes up: a new line of tags could move what is being pressed.
  const pressing = useRef(false);
  const waiting = useRef(false);
  const release = useEffectEvent(() => {
    if (waiting.current && text.trim()) add(text);
    waiting.current = false;
  });
  useEffect(() => {
    const down = () => void (pressing.current = true);
    const up = () => {
      pressing.current = false;
      release();
    };
    window.addEventListener("mousedown", down, true);
    window.addEventListener("mouseup", up, true);
    window.addEventListener("dragend", up, true);
    return () => {
      window.removeEventListener("mousedown", down, true);
      window.removeEventListener("mouseup", up, true);
      window.removeEventListener("dragend", up, true);
    };
  }, []);

  function handleKeys(event: KeyboardEvent<HTMLInputElement>) {
    // 229 is Safari, for the Enter that ends a word in Japanese or Chinese.
    if (event.nativeEvent.isComposing || event.keyCode === 229) return;
    if (event.key === "Enter" && text.trim()) {
      event.preventDefault();
      add(text);
    } else if (event.key === "Backspace" && !text && tags.length > 0) {
      change(tags.slice(0, -1), `${tags.at(-1)} removed`);
    }
  }

  return (
    <Field id={field.id} label={label} hint={hint} error={error}>
      <div
        data-invalid={error ? "" : undefined}
        onClick={(event) => event.target === event.currentTarget && input.current?.focus()}
        className={cn(
          control,
          "flex min-h-10 cursor-text flex-wrap items-center gap-1.5 p-1.5 has-[input:focus-visible]:outline-2 has-[input:focus-visible]:outline-offset-2 has-[input:focus-visible]:outline-cr-focus data-invalid:border-cr-danger",
          disabled && "cursor-not-allowed opacity-50",
          className
        )}
      >
        {tags.map((tag) => (
          <span key={tag} className="flex max-w-full min-w-0 items-center rounded-[calc(var(--radius-cr)*0.7)] bg-cr-soft ps-2 text-sm font-medium text-cr-on-soft">
            <span className="min-w-0 truncate">{tag}</span>
            <button
              type="button"
              aria-label={`Remove ${tag}`}
              disabled={disabled}
              onClick={() => {
                change(tags.filter((other) => other !== tag), `${tag} removed`);
                input.current?.focus();
              }}
              className="cr-focus grid size-7 shrink-0 cursor-pointer place-items-center rounded-cr hover:bg-cr-soft-hover disabled:cursor-not-allowed pointer-coarse:size-9"
            >
              <Icon name="close" className="size-3" />
            </button>
            {name && <input type="hidden" name={name} value={tag} disabled={disabled} />}
          </span>
        ))}
        <input
          {...field.control}
          ref={input}
          id={field.id}
          value={text}
          disabled={disabled}
          placeholder={tags.length ? undefined : placeholder}
          onChange={(event) => {
            if (/[,\n]/.test(event.target.value)) add(event.target.value);
            else setText(event.target.value);
          }}
          onBlur={() => {
            if (pressing.current) waiting.current = true;
            else if (text.trim()) add(text);
          }}
          onKeyDown={handleKeys}
          className="h-7 min-w-24 flex-1 bg-transparent px-1.5 outline-none placeholder:text-cr-muted"
        />
      </div>
      <p role="status" className={message.startsWith("No more") ? "text-sm text-cr-muted" : "sr-only"}>{message}</p>
    </Field>
  );
}

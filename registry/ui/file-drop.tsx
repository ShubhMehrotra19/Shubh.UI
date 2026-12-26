"use client";

import { useRef, useState, type DragEvent } from "react";
import { cn } from "@/registry/lib/cn";
import { Field, useField, type FieldProps } from "@/registry/lib/field";
import { Icon } from "@/registry/lib/icons";
import { useFormReset } from "@/registry/lib/use-form-reset";

export type FileDropProps = FieldProps & {
  /** Gives every chosen file each time the list changes. */
  onFilesChange?: (files: File[]) => void;
  multiple?: boolean;
  /** As on a file input: `image/*,.pdf`. Checked for dropped files too. */
  accept?: string;
  /** The largest file allowed, in bytes. */
  maxSize?: number;
  name?: string;
  required?: boolean;
  disabled?: boolean;
  id?: string;
  className?: string;
};

const units = ["bytes", "KB", "MB", "GB"];

function inWords(bytes: number) {
  const unit = Math.min(units.length - 1, Math.floor(Math.log10(Math.max(bytes, 1)) / 3));
  return `${Number((bytes / 1000 ** unit).toFixed(1))} ${units[unit]}`;
}

function isAccepted(file: File, accept?: string) {
  if (!accept?.trim()) return true;
  return accept.split(",").some((entry) => {
    const rule = entry.trim().toLowerCase();
    if (rule.startsWith(".")) return file.name.toLowerCase().endsWith(rule);
    if (rule.endsWith("/*")) return file.type.startsWith(rule.slice(0, -1));
    return rule === "*" || file.type === rule;
  });
}

const isSameFile = (a: File, b: File) =>
  a.name === b.name && a.size === b.size && a.lastModified === b.lastModified;

/** Choose files or drop them in. Reset its form, or give it a new `key`, to empty it after an upload. */
export function FileDrop({
  label,
  hint,
  error,
  onFilesChange,
  multiple = false,
  accept,
  maxSize,
  name,
  required,
  disabled = false,
  id,
  className,
}: FileDropProps) {
  const field = useField({ id, hint, error });
  const input = useRef<HTMLInputElement>(null);
  const [files, setFiles] = useState<File[]>([]);
  const [refused, setRefused] = useState<string[]>([]);
  const [over, setOver] = useState(false);

  useFormReset(field.id, () => {
    setRefused([]);
    update([]);
  });

  function update(next: File[]) {
    setFiles(next);
    onFilesChange?.(next);
    // Keeps the input in step, so a plain form sends dropped files as well.
    if (input.current && typeof DataTransfer !== "undefined") {
      const transfer = new DataTransfer();
      next.forEach((file) => transfer.items.add(file));
      input.current.files = transfer.files;
    }
  }

  function add(added: File[]) {
    const reasons: string[] = [];
    const good = added.filter((file) => {
      if (!isAccepted(file, accept)) reasons.push(`${file.name} is not a file type you can add here.`);
      else if (maxSize !== undefined && file.size > maxSize) reasons.push(`${file.name} is larger than ${inWords(maxSize)}.`);
      else return true;
      return false;
    });
    if (!multiple && good.length > 1) reasons.push(`Only one file can be added, so ${good[0].name} was kept.`);
    const next = multiple || !good.length ? [...files] : [];
    for (const file of multiple ? good : good.slice(0, 1)) {
      if (next.some((other) => isSameFile(other, file))) reasons.push(`${file.name} is already added.`);
      else next.push(file);
    }
    setRefused(reasons);
    update(next);
  }

  function drop(event: DragEvent) {
    event.preventDefault();
    setOver(false);
    if (!disabled) add(Array.from(event.dataTransfer.files));
  }

  return (
    <Field id={field.id} label={label} hint={hint} error={error} className={className}>
      <div
        data-dropzone
        data-over={over ? "" : undefined}
        data-invalid={error ? "" : undefined}
        onDragOver={(event) => {
          event.preventDefault();
          if (!disabled) setOver(true);
        }}
        onDragLeave={(event) => {
          if (!event.currentTarget.contains(event.relatedTarget as Node | null)) setOver(false);
        }}
        onDrop={drop}
        className="relative rounded-cr border border-dashed border-cr-control bg-cr-surface text-cr-ink has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-cr-focus has-disabled:opacity-50 data-invalid:border-cr-danger data-over:border-solid data-over:border-cr-focus data-over:bg-cr-soft"
      >
        <input
          {...field.control}
          ref={input}
          id={field.id}
          type="file"
          name={name}
          required={required}
          multiple={multiple}
          accept={accept}
          disabled={disabled}
          onChange={(event) => {
            const picked = Array.from(event.target.files ?? []);
            if (picked.length) add(picked);
            else update(files); // Closing the browser's window without choosing keeps what was there.
          }}
          className="absolute inset-0 size-full cursor-pointer opacity-0 disabled:cursor-not-allowed"
        />
        <div aria-hidden className="pointer-events-none flex flex-col items-center gap-2 px-4 py-7 text-center text-sm">
          <Icon name="upload" className="size-5 text-cr-muted" />
          <p>
            <span className="font-semibold underline underline-offset-4">Choose {multiple ? "files" : "a file"}</span> or
            drop {multiple ? "them" : "it"} here
          </p>
          {maxSize !== undefined && <p className="text-cr-muted">Up to {inWords(maxSize)}{multiple && " each"}</p>}
        </div>
      </div>
      <div role="alert" className="text-sm font-medium wrap-anywhere text-cr-danger empty:hidden">
        {refused.map((reason, index) => <p key={index}>{reason}</p>)}
      </div>
      {files.length > 0 && (
        <ul aria-label="Chosen files" className="divide-y divide-cr-line text-sm text-cr-ink">
          {files.map((file, index) => (
            <li key={`${file.name}-${file.size}-${file.lastModified}`} className="flex items-center gap-3 py-1">
              <span className="min-w-0 flex-1 truncate" title={file.name}>{file.name}</span>
              <span className="shrink-0 text-cr-muted tabular-nums">{inWords(file.size)}</span>
              <button
                type="button"
                disabled={disabled}
                aria-label={`Remove ${file.name}`}
                onClick={() => {
                  update(files.filter((_, place) => place !== index));
                  setRefused([]);
                  input.current?.focus();
                }}
                className="cr-focus grid size-8 shrink-0 cursor-pointer place-items-center rounded-cr text-cr-muted hover:bg-cr-subtle hover:text-cr-ink pointer-coarse:size-11"
              >
                <Icon name="close" />
              </button>
            </li>
          ))}
        </ul>
      )}
    </Field>
  );
}

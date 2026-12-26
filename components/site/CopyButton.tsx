"use client";

import { useEffect, useRef, useState } from "react";
import { clsx } from "clsx";

/** Copies text it has, or text it must first fetch. Says when it couldn't. */
export function CopyButton({ label, text, className = "site-link" }: { label: string; text: string | (() => Promise<string>); className?: string }) {
  const [state, setState] = useState<"ready" | "copied" | "failed">("ready");
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => () => clearTimeout(timer.current), []);

  async function copy() {
    clearTimeout(timer.current);
    try {
      if (typeof text === "string") await navigator.clipboard.writeText(text);
      // Safari only allows copying during the press, so it is handed the promise and not the result.
      else await navigator.clipboard.write([new ClipboardItem({ "text/plain": text().then((value) => new Blob([value], { type: "text/plain" })) })]);
      setState("copied");
    } catch {
      setState("failed");
    }
    timer.current = setTimeout(() => setState("ready"), 4000);
  }

  return (
    <button type="button" onClick={copy} className={clsx("site-focus min-h-9 shrink-0 text-small pointer-coarse:min-h-11", className)}>
      <span aria-live="polite">{state === "copied" ? "Copied" : state === "failed" ? "Couldn't copy" : label}</span>
    </button>
  );
}

/** Fetches a page of text, such as `/ai/button.md`. */
export function CopyPage({ label, from, className }: { label: string; from: string; className?: string }) {
  return (
    <CopyButton
      label={label}
      className={className}
      text={() => fetch(from).then((response) => (response.ok ? response.text() : Promise.reject(new Error(response.statusText))))}
    />
  );
}

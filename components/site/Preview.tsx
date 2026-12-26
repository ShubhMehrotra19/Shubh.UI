"use client";

import { useState } from "react";
import { Frame } from "@/components/site/Frame";

/** A component's live sample, with its own light and dark and a phone width. */
export function Preview({ name, title, room }: { name: string; title: string; room: number }) {
  const [mode, setMode] = useState<"light" | "dark">();
  const [phone, setPhone] = useState(false);
  const choice = (label: string, pressed: boolean, choose: () => void) => (
    <button
      type="button"
      aria-pressed={pressed}
      onClick={choose}
      className="site-focus h-9 cursor-pointer text-site-quiet underline-offset-4 hover:text-site-ink aria-pressed:text-site-ink aria-pressed:underline pointer-coarse:h-11"
    >
      {label}
    </button>
  );
  return (
    <section aria-label="Live sample">
      <div className="mb-2 flex flex-wrap justify-between gap-x-8 text-small">
        <div role="group" aria-label="Sample colors" className="flex gap-5">
          {choice("Match page", !mode, () => setMode(undefined))}
          {choice("Light", mode === "light", () => setMode("light"))}
          {choice("Dark", mode === "dark", () => setMode("dark"))}
        </div>
        <div role="group" aria-label="Sample width" className="hidden gap-5 sm:flex">
          {choice("Full width", !phone, () => setPhone(false))}
          {choice("Phone", phone, () => setPhone(true))}
        </div>
      </div>
      <Frame eager src={`/sample/${name}`} title={`${title} sample`} room={room} mode={mode} className={phone ? "max-w-[24.5rem]" : undefined} />
    </section>
  );
}

"use client";

import { useSyncExternalStore } from "react";
import { CopyButton } from "@/components/site/CopyButton";

const never = () => () => {};

/** A command that fetches from this site, at whatever address it is running. */
export function Command({ name, fallback }: { name: string; fallback: string }) {
  const origin = useSyncExternalStore(never, () => location.origin, () => fallback);
  const command = `npx shadcn@latest add ${origin}/r/${name}.json`;
  return (
    <div className="flex items-center justify-between gap-4 border border-site-line bg-site-raised px-4 py-1">
      <code className="min-w-0 py-2 wrap-anywhere site-code">{command}</code>
      <CopyButton label="Copy" text={command} />
    </div>
  );
}

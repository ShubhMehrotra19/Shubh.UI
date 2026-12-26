"use client";

import { useState, useSyncExternalStore, type ReactNode } from "react";

const never = () => () => {};

/** Starts a sample that moves once the page is ready, and lets people see it again. */
export function Replay({ again, children }: { again: boolean; children: ReactNode }) {
  const ready = useSyncExternalStore(never, () => true, () => false);
  const [run, setRun] = useState(0);
  return (
    <div className="flex w-full max-w-full flex-col items-center gap-8">
      <div key={run} className="flex min-h-24 w-full items-center justify-center [&>[class*=max-w]]:w-full">{ready && children}</div>
      {again && (
        <button type="button" onClick={() => setRun(run + 1)} className="cr-focus h-9 cursor-pointer rounded-cr px-3 text-sm font-medium text-cr-muted hover:bg-cr-subtle hover:text-cr-ink motion-reduce:hidden pointer-coarse:h-11">
          Play again
        </button>
      )}
    </div>
  );
}

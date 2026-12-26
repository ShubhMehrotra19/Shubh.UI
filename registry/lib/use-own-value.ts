import { useState } from "react";

/** The value a parent gives, or our own while it gives none. Going back to `undefined` empties it. */
export function useOwnValue<T>(value: T | null | undefined, initial: T | null) {
  const [own, setOwn] = useState(initial);
  const [last, setLast] = useState(value);
  if (last !== value) {
    setLast(value);
    if (value === undefined) setOwn(null);
  }
  return [value === undefined ? own : value, setOwn] as const;
}

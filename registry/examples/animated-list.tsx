"use client";

import { useState } from "react";
import { AnimatedList } from "@/registry/ui/animated-list";
import { Button } from "@/registry/ui/button";

const all = ["Moon", "Jupiter", "Saturn", "Orion Nebula", "Andromeda"];

export default function AnimatedListExample() {
  const [names, setNames] = useState(all.slice(0, 4));
  const spare = all.find((name) => !names.includes(name));
  return (
    <div className="max-w-sm">
      <div className="mb-4 flex flex-wrap gap-2">
        <Button variant="secondary" onClick={() => setNames([...names.slice(1), names[0]])}>First to last</Button>
        <Button variant="ghost" onClick={() => setNames(spare ? [spare, ...names] : names.slice(1))}>{spare ? "Add one" : "Remove one"}</Button>
      </div>
      <AnimatedList aria-label="Tonight's order" className="flex flex-col gap-2">
        {names.map((name) => <li key={name} className="rounded-cr border border-cr-line bg-cr-surface px-4 py-3 text-sm font-semibold">{name}</li>)}
      </AnimatedList>
    </div>
  );
}

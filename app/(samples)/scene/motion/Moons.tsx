"use client";

import { useEffect, useRef, useState } from "react";
import { AnimatedList } from "@/registry/ui/animated-list";
import { NumberTicker } from "@/registry/ui/number-ticker";
import { Orbit } from "@/registry/ui/orbit";
import { TextReveal } from "@/registry/ui/text-reveal";
import { Toggle, ToggleGroup } from "@/registry/ui/toggle-group";

/** Kilometers. */
const moons = [
  { name: "Io", distance: 421_800, size: 3_643 },
  { name: "Europa", distance: 671_100, size: 3_122 },
  { name: "Ganymede", distance: 1_070_400, size: 5_268 },
  { name: "Callisto", distance: 1_882_700, size: 4_821 },
];

/** Four moons to sort, made only of Crescent's animated components. */
export function Moons() {
  const root = useRef<HTMLElement>(null);
  const [seen, setSeen] = useState(0);
  const [by, setBy] = useState<"distance" | "size">("distance");
  const sorted = by === "distance" ? moons : [...moons].sort((a, b) => b.size - a.size);

  // The sample loads before it is on screen, so it starts again once someone can see it.
  useEffect(() => {
    let first = true;
    const view = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) {
        view.disconnect();
        if (!first) setSeen(1);
      }
      first = false;
    }, { threshold: 0.2 });
    if (root.current) view.observe(root.current);
    return () => view.disconnect();
  }, []);

  return (
    <main ref={root} className="mx-auto grid max-w-5xl items-center gap-x-14 gap-y-10 px-5 py-10 sm:px-10 md:grid-cols-[1.1fr_1fr]">
      <div className="min-w-0">
        <TextReveal key={seen} as="h1" className="text-3xl leading-tight font-semibold tracking-tight text-balance">Galileo found four moons around Jupiter in 1610</TextReveal>
        <ToggleGroup aria-label="Sort by" value={[by]} onValueChange={([next]) => next && setBy(next as typeof by)} className="mt-6">
          <Toggle value="distance">Distance</Toggle>
          <Toggle value="size">Size</Toggle>
        </ToggleGroup>
        <AnimatedList as="ol" aria-label="Moons" className="mt-4 flex flex-col gap-2">
          {sorted.map((moon) => (
            <li key={moon.name} className="flex items-baseline justify-between gap-4 rounded-cr border border-cr-line bg-cr-surface px-4 py-3">
              <span className="font-semibold">{moon.name}</span>
              <span className="text-sm text-cr-muted"><NumberTicker value={moon[by]} /> km {by === "distance" ? "away" : "across"}</span>
            </li>
          ))}
        </AnimatedList>
      </div>
      <Orbit aria-label="Jupiter and its moons" seconds={48} center={<span className="text-xl font-semibold">Jupiter</span>}>
        {moons.map(({ name }) => (
          <span key={name} className="block rounded-cr border border-cr-line bg-cr-surface px-2.5 py-1.5 text-sm font-medium">{name}</span>
        ))}
      </Orbit>
    </main>
  );
}

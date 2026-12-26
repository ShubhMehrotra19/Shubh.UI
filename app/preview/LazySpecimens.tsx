"use client";

import { lazy, Suspense, useEffect, useRef, useState } from "react";

const Specimens = lazy(() => import("./Specimens"));
const firstActions = ["pointermove", "pointerdown", "keydown", "scroll"] as const;

/** Loads the components on the first sign of a visitor, or once they are in view. */
export function LazySpecimens() {
  const place = useRef<HTMLDivElement>(null);
  const [wanted, setWanted] = useState(false);

  useEffect(() => {
    const show = () => setWanted(true);
    const view = new IntersectionObserver(([entry]) => entry.isIntersecting && show());
    if (place.current) view.observe(place.current);
    firstActions.forEach((name) => window.addEventListener(name, show, { once: true, passive: true }));
    return () => {
      view.disconnect();
      firstActions.forEach((name) => window.removeEventListener(name, show));
    };
  }, []);

  const outline = (
    <div role="status" className="mt-8 grid gap-4 lg:grid-cols-2">
      <span className="sr-only">Loading the components</span>
      <div className="h-[37rem] rounded-cr bg-cr-subtle" />
      <div className="h-[37rem] rounded-cr bg-cr-subtle" />
    </div>
  );

  return <div ref={place}>{wanted ? <Suspense fallback={outline}><Specimens /></Suspense> : outline}</div>;
}

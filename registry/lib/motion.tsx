"use client";

import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import { useEffect, useEffectEvent, useRef, useState, useSyncExternalStore, type DependencyList, type RefObject } from "react";
import { cn } from "@/registry/lib/cn";
import { Icon } from "@/registry/lib/icons";

gsap.registerPlugin(useGSAP);

/** True for people who haven't asked their device for less motion. */
export const MOVING = "(prefers-reduced-motion: no-preference)";

const never = () => () => {};
/** Whether the page arrived from the server with this already in it, so people may be reading it. */
function useFromServer() {
  const hydrating = useSyncExternalStore(never, () => false, () => true);
  return useState(hydrating)[0];
}

/**
 * Plays once, when the element comes into view. What is on the first screen of a
 * page stays still: hiding it again to bring it in would only make people wait.
 */
export function useArrival(root: RefObject<HTMLElement | SVGElement | null>, play: () => void, dependencies: DependencyList = []) {
  const fromServer = useFromServer();
  useGSAP((_, safe) => {
    const element = root.current;
    if (!element || !safe) return;
    const media = gsap.matchMedia();
    media.add(MOVING, () => {
      const box = element.getBoundingClientRect();
      const inView = box.top < innerHeight && box.bottom > 0;
      if (inView && fromServer) return;
      if (inView) return play();
      gsap.set(element, { opacity: 0 });
      const start = safe(() => {
        gsap.set(element, { clearProps: "opacity" });
        play();
      });
      const view = new IntersectionObserver(([entry]) => {
        if (!entry.isIntersecting) return;
        view.disconnect();
        start();
      }, { rootMargin: "0px 0px -10% 0px" });
      view.observe(element);
      return () => view.disconnect();
    });
  }, { dependencies: [...dependencies], revertOnUpdate: true });
}

/**
 * Keeps something moving, and holds it while it is pointed at, focused, off the
 * screen or paused. `build` runs again when a dependency changes.
 */
export function useLoop(root: RefObject<HTMLElement | null>, build: () => gsap.core.Animation | undefined, dependencies: DependencyList) {
  const [paused, setPaused] = useState(false);
  const motion = useRef<gsap.core.Animation>(undefined);
  const held = useRef({ pointer: false, focus: false, away: false, paused: false });
  const settle = () => void motion.current?.paused(Object.values(held.current).some(Boolean));

  useGSAP(() => {
    gsap.matchMedia().add(MOVING, () => {
      motion.current = build();
      settle();
      return () => (motion.current = undefined);
    });
  }, { dependencies: [...dependencies], revertOnUpdate: true });

  const hold = useEffectEvent((why: "pointer" | "focus" | "away", on: boolean) => {
    held.current[why] = on;
    settle();
  });
  useEffect(() => {
    const element = root.current;
    if (!element) return;
    const enter = (event: PointerEvent) => event.pointerType === "mouse" && hold("pointer", true);
    const leave = () => hold("pointer", false);
    const focus = () => hold("focus", true);
    const blur = () => hold("focus", false);
    element.addEventListener("pointerenter", enter);
    element.addEventListener("pointerleave", leave);
    element.addEventListener("focusin", focus);
    element.addEventListener("focusout", blur);
    const view = new IntersectionObserver(([entry]) => hold("away", !entry.isIntersecting));
    view.observe(element);
    return () => {
      element.removeEventListener("pointerenter", enter);
      element.removeEventListener("pointerleave", leave);
      element.removeEventListener("focusin", focus);
      element.removeEventListener("focusout", blur);
      view.disconnect();
    };
  }, [root]);

  function toggle() {
    held.current.paused = !paused;
    setPaused(!paused);
    settle();
  }
  return { paused, toggle };
}

/** Ends what an event handler set moving, when its element goes away. */
export function useStop(root: RefObject<Element | null>) {
  useEffect(() => {
    const element = root.current;
    return () => {
      if (element) gsap.killTweensOf([element, ...element.children]);
    };
  }, [root]);
}

/** Stops and starts a loop. Anything that moves for more than five seconds needs one. */
export function PauseButton({ paused, onClick, className }: { paused: boolean; onClick: () => void; className?: string }) {
  return (
    <button
      type="button"
      aria-label={paused ? "Play" : "Pause"}
      onClick={onClick}
      className={cn("cr-focus grid size-8 cursor-pointer place-items-center rounded-cr text-cr-muted hover:bg-cr-subtle hover:text-cr-ink motion-reduce:hidden pointer-coarse:size-11", className)}
    >
      <Icon name={paused ? "play" : "pause"} />
    </button>
  );
}

export { gsap, useGSAP };

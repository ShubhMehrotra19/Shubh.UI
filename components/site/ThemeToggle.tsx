"use client";

import { useEffect, useSyncExternalStore } from "react";
import { resolveMode, THEME_KEY, type Theme } from "@/lib/theme";

const listeners = new Set<() => void>();
let unsaved: Theme | null = null;

const systemMode = () => matchMedia("(prefers-color-scheme: dark)");

function read(): Theme {
  if (unsaved) return unsaved;
  try {
    const stored = localStorage.getItem(THEME_KEY);
    return stored === "light" || stored === "dark" ? stored : "system";
  } catch {
    return "system";
  }
}

function choose(theme: Theme) {
  try {
    localStorage.setItem(THEME_KEY, theme);
  } catch {
    // Storage is blocked, so the choice lasts until the page closes.
    unsaved = theme;
  }
  listeners.forEach((listener) => listener());
}

function subscribe(listener: () => void) {
  const system = systemMode();
  listeners.add(listener);
  window.addEventListener("storage", listener);
  system.addEventListener("change", listener);
  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", listener);
    system.removeEventListener("change", listener);
  };
}

/** Each star: across, down and size, in the sky's 80 by 40 box. */
const stars = [
  [10, 11, 0.9], [17, 28, 1.3], [24, 8, 0.7], [27, 20, 1], [35, 31, 0.8],
  [38, 12, 1.4], [8, 22, 0.6], [30, 34, 0.6], [44, 24, 0.7],
];

/**
 * A small sky. By day the sun sits on the left; by night a cratered crescent
 * sits on the right among the stars. The picture follows the `.dark` class, so
 * it is right from the first paint.
 */
export function ThemeToggle() {
  const theme = useSyncExternalStore<Theme>(subscribe, read, () => "system");
  const dark = useSyncExternalStore(
    subscribe,
    () => resolveMode(read(), systemMode().matches) === "dark",
    () => false
  );

  useEffect(() => {
    document.documentElement.classList.toggle("dark", dark);
  }, [dark]);

  return (
    <div className="flex items-center gap-2">
      <button
        type="button"
        aria-pressed={theme === "system"}
        onClick={() => choose("system")}
        className="cr-focus h-9 cursor-pointer rounded-cr px-3 text-sm font-medium text-cr-muted hover:text-cr-ink aria-pressed:bg-cr-soft aria-pressed:text-cr-on-soft pointer-coarse:h-11"
      >
        Match system
      </button>
      <button
        type="button"
        role="switch"
        aria-label="Dark mode"
        aria-checked={dark}
        onClick={() => choose(dark ? "light" : "dark")}
        className="cr-focus relative h-10 w-20 shrink-0 cursor-pointer overflow-hidden rounded-full bg-sky-day pointer-coarse:h-11 pointer-coarse:w-22"
      >
        <svg aria-hidden viewBox="0 0 80 40" className="absolute inset-0 size-full">
          <g className="fill-cloud transition duration-500 ease-out motion-reduce:transition-none [.dark_&]:translate-y-5 [.dark_&]:opacity-0">
            <path d="M44 34a5 5 0 0 1 1-9.9 7.5 7.5 0 0 1 14-2.4 6 6 0 0 1 8.6 5A3.8 3.8 0 0 1 67 34Z" />
            <path d="M52 13a2.2 2.2 0 0 1 .4-4.3 3.6 3.6 0 0 1 6.7-.9A2.7 2.7 0 0 1 62 13Z" opacity=".7" />
          </g>
          <g className="opacity-0 transition-opacity duration-500 ease-out motion-reduce:transition-none [.dark_&]:opacity-100">
            <rect width="80" height="40" className="fill-sky-night" />
            {stars.map(([x, y, size]) => (
              <circle key={`${x}-${y}`} cx={x} cy={y} r={size} className="fill-cloud" />
            ))}
            <path d="M22 13.500q.5 2.5 3 3-2.5.5-3 3-.5-2.5-3-3 2.5-.5 3-3Z" className="fill-cr-gold" />
          </g>
          <g className="transition duration-500 ease-out motion-reduce:transition-none [.dark_&]:translate-x-10 [.dark_&]:opacity-0">
            <g className="stroke-sun" strokeWidth="2.2" strokeLinecap="round">
              {[0, 45, 90, 135, 180, 225, 270, 315].map((turn) => (
                <path key={turn} d="M20 7v-2.2" transform={`rotate(${turn} 20 20)`} />
              ))}
            </g>
            <circle cx="20" cy="20" r="9.5" className="fill-sun" />
            <circle cx="17.5" cy="17.5" r="5" className="fill-sun-glow" />
          </g>
          <g className="-translate-x-10 opacity-0 transition duration-500 ease-out motion-reduce:transition-none [.dark_&]:translate-x-0 [.dark_&]:opacity-100">
            {/* The unlit side, just visible against the sky. */}
            <circle cx="60" cy="20" r="14" className="fill-moon-shade" />
            <path d="M59.51 6.01A14 14 0 1 0 73.29 24.39A11.5 11.5 0 1 1 59.51 6.01Z" className="fill-moon" />
            <g className="fill-moon-crater">
              <circle cx="51" cy="17" r="2.2" />
              <circle cx="54.5" cy="26.5" r="2.8" />
              <circle cx="49.5" cy="22.5" r="1.2" />
              <circle cx="62" cy="30.5" r="1.6" />
              <circle cx="52.8" cy="11.5" r="1.2" />
            </g>
          </g>
        </svg>
      </button>
    </div>
  );
}

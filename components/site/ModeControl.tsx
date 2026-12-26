"use client";

import { useEffect, useSyncExternalStore } from "react";
import { ThemeToggle } from "@/registry/ui/theme-toggle";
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

/** The site's choice of light, dark or system, around the library's own toggle. */
export function ModeControl() {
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
    <div className="flex items-center gap-4">
      <button
        type="button"
        aria-pressed={theme === "system"}
        onClick={() => choose("system")}
        className="site-focus h-9 cursor-pointer text-small text-site-quiet underline-offset-4 hover:text-site-ink aria-pressed:text-site-ink aria-pressed:underline pointer-coarse:h-11"
      >
        Match system
      </button>
      <ThemeToggle checked={dark} onCheckedChange={(next) => choose(next ? "dark" : "light")} />
    </div>
  );
}

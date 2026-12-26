"use client";

import { useEffect, useSyncExternalStore } from "react";
import { resolveMode, THEME_KEY, type Theme } from "@/lib/theme";

const options: { value: Theme; label: string }[] = [
  { value: "light", label: "Light" },
  { value: "dark", label: "Dark" },
  { value: "system", label: "System" },
];

const listeners = new Set<() => void>();
let unsaved: Theme | null = null;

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
  listeners.add(listener);
  window.addEventListener("storage", listener);
  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", listener);
  };
}

export function ThemeSwitch() {
  const theme = useSyncExternalStore<Theme>(subscribe, read, () => "system");

  useEffect(() => {
    const system = matchMedia("(prefers-color-scheme: dark)");
    const apply = () =>
      document.documentElement.classList.toggle("dark", resolveMode(theme, system.matches) === "dark");
    apply();
    system.addEventListener("change", apply);
    return () => system.removeEventListener("change", apply);
  }, [theme]);

  return (
    <div role="group" aria-label="Color mode" className="flex rounded-cr bg-cr-subtle p-1">
      {options.map(({ value, label }) => (
        <button
          key={value}
          type="button"
          aria-pressed={theme === value}
          onClick={() => choose(value)}
          className={`cr-focus h-8 cursor-pointer rounded-[4px] px-3 text-sm font-medium pointer-coarse:h-11 ${
            theme === value ? "bg-cr-surface text-cr-ink" : "text-cr-muted hover:text-cr-ink"
          }`}
        >
          {label}
        </button>
      ))}
    </div>
  );
}

import { afterEach, expect, test, vi } from "vitest";
import { resolveMode, themeScript } from "@/lib/theme";

afterEach(() => {
  vi.restoreAllMocks();
  document.documentElement.className = "";
  localStorage.clear();
});

test.each([
  ["dark", false, "dark"],
  ["light", true, "light"],
  ["system", false, "light"],
  ["system", true, "dark"],
  [null, true, "dark"],
  ["junk", true, "dark"],
] as const)("stored %s with system dark %s gives %s", (stored, systemDark, mode) => {
  expect(resolveMode(stored, systemDark)).toBe(mode);
});

const run = () => new Function(themeScript)();
const system = (dark: boolean) =>
  vi.stubGlobal("matchMedia", () => ({ matches: dark }));

test("the first-paint script applies the stored choice", () => {
  system(false);
  localStorage.setItem("crescent-theme", "dark");
  run();
  expect(document.documentElement.classList.contains("dark")).toBe(true);
});

test("the first-paint script follows the system when storage is blocked", () => {
  system(true);
  vi.spyOn(Storage.prototype, "getItem").mockImplementation(() => {
    throw new Error("blocked");
  });
  expect(run).not.toThrow();
  expect(document.documentElement.classList.contains("dark")).toBe(true);
});

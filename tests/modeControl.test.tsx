import { cleanup, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import axe from "axe-core";
import { afterEach, beforeEach, expect, test, vi } from "vitest";
import { ModeControl } from "@/components/site/ModeControl";

const isDark = () => document.documentElement.classList.contains("dark");
const sky = () => screen.getByRole("switch", { name: "Dark mode" });
const system = () => screen.getByRole("button", { name: "Match system" });

beforeEach(() => {
  localStorage.clear();
  document.documentElement.className = "";
  vi.stubGlobal("matchMedia", () => ({
    matches: true,
    addEventListener() {},
    removeEventListener() {},
  }));
});
afterEach(cleanup);

test("follows the system until someone chooses", () => {
  render(<ModeControl />);
  expect(system().getAttribute("aria-pressed")).toBe("true");
  expect(sky().getAttribute("aria-checked")).toBe("true");
  expect(isDark()).toBe(true);
});

test("the sky switches mode with the keyboard and remembers it", async () => {
  render(<ModeControl />);
  sky().focus();
  await userEvent.keyboard(" ");
  expect(isDark()).toBe(false);
  expect(sky().getAttribute("aria-checked")).toBe("false");
  expect(system().getAttribute("aria-pressed")).toBe("false");
  expect(localStorage.getItem("crescent-theme")).toBe("light");
});

test("goes back to the system's mode", async () => {
  localStorage.setItem("crescent-theme", "light");
  render(<ModeControl />);
  expect(isDark()).toBe(false);
  await userEvent.click(system());
  expect(isDark()).toBe(true);
  expect(localStorage.getItem("crescent-theme")).toBe("system");
});

test("has no accessibility problems", async () => {
  const { container } = render(<ModeControl />);
  const result = await axe.run(container, { rules: { "color-contrast": { enabled: false } } });
  expect(result.violations).toEqual([]);
});

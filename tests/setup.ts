import { cleanup } from "@testing-library/react";
import { afterEach, beforeEach, expect } from "vitest";

// jsdom has no layout, so the parts of the browser that report it need stand-ins.
class Observer {
  observe() {}
  unobserve() {}
  disconnect() {}
}
globalThis.ResizeObserver ??= Observer as unknown as typeof ResizeObserver;
Element.prototype.scrollIntoView ??= () => {};
Element.prototype.getAnimations ??= () => [];
globalThis.PointerEvent ??= MouseEvent as unknown as typeof PointerEvent;

afterEach(cleanup);

// Someone using a component would see these in their own console.
let complaints: string[] = [];
const report = console.error;
beforeEach(() => {
  complaints = [];
  console.error = (...parts: unknown[]) => {
    complaints.push(parts.map(String).join(" ").slice(0, 300));
    report(...parts);
  };
});
afterEach(() => {
  console.error = report;
  expect(complaints).toEqual([]);
});

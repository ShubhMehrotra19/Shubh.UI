import { cleanup } from "@testing-library/react";
import { afterEach } from "vitest";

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

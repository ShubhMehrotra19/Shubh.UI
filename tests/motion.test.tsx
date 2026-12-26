import { act, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { renderToString } from "react-dom/server";
import { hydrateRoot } from "react-dom/client";
import { useState } from "react";
import { afterEach, beforeEach, describe, expect, test, vi } from "vitest";
import registry from "@/registry.json";
import { AnimatedList } from "@/registry/ui/animated-list";
import { Dock } from "@/registry/ui/dock";
import { gsap } from "@/registry/lib/motion";
import { NumberTicker } from "@/registry/ui/number-ticker";
import { Marquee } from "@/registry/ui/marquee";
import { Orbit } from "@/registry/ui/orbit";
import { Reveal } from "@/registry/ui/reveal";
import { TextReveal } from "@/registry/ui/text-reveal";

const names = registry.components.filter((component) => component.group === "Motion").map(({ name }) => name);
const wait = (seconds: number) => act(() => new Promise((resolve) => setTimeout(resolve, seconds * 1000)));

test.each(names)("%s is all there without scripts, and still for people who ask for less motion", async (name) => {
  const { default: Example } = await import(`../registry/examples/${name}.tsx`);
  const html = renderToString(<Example />);
  if (name !== "rotating-words" && name !== "dock") expect(html).not.toMatch(/opacity-0|opacity:\s*0/);
  const before = gsap.globalTimeline.getChildren().length;
  const { container } = render(<Example />);
  expect(gsap.globalTimeline.getChildren().length).toBe(before);
  expect(container.innerHTML).not.toMatch(/style="[^"]*(opacity: 0|translate)/);
});

describe("with motion", () => {
  let come: ((entries: { isIntersecting: boolean }[]) => void)[] = [];
  /** Where everything on the page seems to be. */
  let top = 100;
  beforeEach(() => {
    come = [];
    top = 100;
    vi.stubGlobal("matchMedia", (query: string) => ({ matches: query.includes("no-preference"), media: query, addEventListener() {}, removeEventListener() {}, addListener() {}, removeListener() {} }));
    vi.stubGlobal("IntersectionObserver", class {
      constructor(callback: (entries: { isIntersecting: boolean }[]) => void) { come.push(callback); }
      observe() {}
      disconnect() {}
    });
    vi.spyOn(Element.prototype, "getBoundingClientRect").mockImplementation(() => ({ top, bottom: top + 50, left: 0, right: 100, width: 100, height: 50, x: 0, y: top, toJSON() {} }));
  });
  afterEach(() => {
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
  });
  const group = <Reveal><p>One</p><p>Two</p></Reveal>;
  const opacity = (text: string) => screen.getByText(text).style.opacity;

  test("the first screen of a page from the server never hides", async () => {
    const box = document.body.appendChild(document.createElement("div"));
    box.innerHTML = renderToString(group);
    const root = await act(async () => hydrateRoot(box, group));
    expect(opacity("One")).toBe("");
    expect(box.firstElementChild!.getAttribute("style")).toBeNull();
    act(() => root.unmount());
    box.remove();
  });

  test("what is further down waits, then comes in and leaves nothing behind", async () => {
    top = 5000;
    const { container } = render(group);
    const root = container.firstElementChild as HTMLElement;
    expect(root.style.opacity).toBe("0");
    act(() => come[0]([{ isIntersecting: true }]));
    expect(root.style.opacity).toBe("");
    expect(opacity("Two")).toBe("0");
    await wait(0.9);
    expect(opacity("One") + opacity("Two")).toBe("");
  });

  test("revealed text goes back to plain text", async () => {
    render(<TextReveal>Clear skies tonight</TextReveal>);
    await wait(1.2);
    expect(screen.getByText("Clear skies tonight").childElementCount).toBe(0);
  });

  test("a number counts up, and on from where it is", async () => {
    const { rerender, container } = render(<NumberTicker value={100} />);
    const shown = () => Number(container.querySelector("[aria-hidden]")!.textContent);
    expect(shown()).toBe(0);
    expect(container.querySelector(".sr-only")!.textContent).toBe("100");
    await wait(0.2);
    const middle = shown();
    expect(middle).toBeGreaterThan(0);
    expect(middle % 1).toBe(0);
    rerender(<NumberTicker value={200} />);
    expect(shown()).toBeGreaterThanOrEqual(middle);
    expect(shown()).toBeLessThan(200);
    await wait(1);
    expect(shown()).toBe(200);
  });

  test("a loop stops with its button and while pointed at", async () => {
    render(<Orbit aria-label="Moons" center="Jupiter"><span>Io</span><span>Europa</span></Orbit>);
    const loop = () => gsap.globalTimeline.getChildren(false).find((motion) => motion.repeat() === -1)!;
    expect(loop().paused()).toBe(false);
    await userEvent.click(screen.getByRole("button", { name: "Pause" }));
    expect(loop().paused()).toBe(true);
    await userEvent.click(screen.getByRole("button", { name: "Play" }));
    expect(loop().paused()).toBe(false);
    act(() => come.at(-1)!([{ isIntersecting: false }]));
    expect(loop().paused()).toBe(true);
  });

  test("a list keeps its order and forgets nothing when it changes fast", async () => {
    function Example() {
      const [items, setItems] = useState(["a", "b", "c"]);
      return <><button onClick={() => setItems([...items.slice(1), items[0]])}>Turn</button><AnimatedList>{items.map((item) => <li key={item}>{item}</li>)}</AnimatedList></>;
    }
    const { unmount } = render(<Example />);
    for (let i = 0; i < 4; i++) await userEvent.click(screen.getByRole("button"));
    expect(screen.getAllByRole("listitem").map((item) => item.textContent)).toEqual(["b", "c", "a"]);
    await wait(0.6);
    expect(screen.getByText("a").getAttribute("style") || "").not.toMatch(/translate|opacity/);
    unmount();
  });
});

test("only one copy of a marquee is read or reached", () => {
  render(<Marquee aria-label="Names"><a href="/a">A</a></Marquee>);
  expect(screen.getAllByRole("link")).toHaveLength(1);
});

test("a dock mixes links and buttons, each with a name", async () => {
  const press = vi.fn();
  render(<Dock aria-label="Places" items={[{ label: "Home", icon: "H", href: "/", active: true }, { label: "Search", icon: "S", onClick: press }]} />);
  expect(screen.getByRole("link", { name: "Home" }).getAttribute("aria-current")).toBe("page");
  await userEvent.click(screen.getByRole("button", { name: "Search" }));
  expect(press).toHaveBeenCalledOnce();
});

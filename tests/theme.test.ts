import { readdirSync, readFileSync } from "node:fs";
import { describe, expect, test } from "vitest";
import { contrast } from "./contrast";

const components = readFileSync("registry/theme/crescent.css", "utf8");
const site = readFileSync("app/(site)/site.css", "utf8");

/** The colors one mode defines, by name without the prefix. */
function colors(selector: string, css = components) {
  const start = css.indexOf(`${selector} {`);
  expect(start, `${selector} block`).toBeGreaterThan(-1);
  const block = css.slice(start, css.indexOf("}", start));
  return Object.fromEntries(
    [...block.matchAll(/--(?:cr|site)-([\w-]+):\s*(oklch\([^)/]+\));/g)].map((m) => [m[1], m[2]])
  );
}

const pairs: [string, string, number][] = [
  ["ink", "canvas", 4.5],
  ["ink", "surface", 4.5],
  ["ink", "subtle", 4.5],
  ["muted", "canvas", 4.5],
  ["muted", "surface", 4.5],
  ["muted", "subtle", 4.5],
  ["on-primary", "primary", 4.5],
  ["on-primary", "primary-hover", 4.5],
  ["on-gold", "gold", 4.5],
  ["on-gold", "gold-hover", 4.5],
  ["on-soft", "soft", 4.5],
  ["on-soft", "soft-hover", 4.5],
  ["on-danger", "danger", 4.5],
  ["danger", "surface", 4.5],
  ["danger", "canvas", 4.5],
  ["primary", "canvas", 2.5],
  ["focus", "canvas", 3],
  ["focus", "surface", 3],
  ["control", "surface", 3],
  // The switch knob on its track, on and off.
  ["gold", "primary", 3],
  ["on-primary", "control", 3],
];

test("contrast helper matches known values", () => {
  expect(contrast("oklch(0 0 0)", "oklch(1 0 0)")).toBeCloseTo(21, 1);
  // Pure sRGB red on white is 4.00.
  expect(contrast("oklch(0.62796 0.25768 29.234)", "oklch(1 0 0)")).toBeCloseTo(4, 1);
});

describe.each([":root", ".dark"])("%s", (selector) => {
  test.each(pairs)("%s on %s is at least %s to 1", (text, background, minimum) => {
    const mode = colors(selector);
    expect(contrast(mode[text], mode[background])).toBeGreaterThanOrEqual(minimum);
  });
});

test("both modes define the same colors", () => {
  expect(Object.keys(colors(".dark")).sort()).toEqual(Object.keys(colors(":root")).sort());
});

describe.each([":root", ".dark"])("site %s", (selector) => {
  test.each([
    ["ink", "page", 4.5],
    ["ink", "raised", 4.5],
    ["quiet", "page", 4.5],
    ["quiet", "raised", 4.5],
  ] as const)("%s on %s is at least %s to 1", (text, background, minimum) => {
    const mode = colors(selector, site);
    expect(contrast(mode[text], mode[background])).toBeGreaterThanOrEqual(minimum);
  });
});

describe("the site and the components keep separate designs", () => {
  const read = (path: string) => readFileSync(path, "utf8");
  const under = (folder: string) =>
    readdirSync(folder, { recursive: true, withFileTypes: true })
      .filter((file) => file.isFile() && /\.(tsx?|css)$/.test(file.name))
      .map((file) => `${file.parentPath}/${file.name}`);

  test("the site's own files never use component styles", () => {
    const files = [...under("components"), ...under("app/(site)")].filter((file) => !file.endsWith("site.css"));
    // The guide may write about the theme, but no element may wear it.
    const worn = /\b(?:bg|text|border|divide|fill|stroke|outline|rounded|shadow)-cr\b|\bcr-focus\b/;
    expect(files.filter((file) => worn.test(read(file).replace(/^const \w+ = `[^`]*`;/gm, "")))).toEqual([]);
  });

  test("components never use site styles", () => {
    const files = [...under("registry"), ...under("app/(samples)")];
    expect(files.filter((file) => /\bsite-/.test(read(file)))).toEqual([]);
  });

  test("the backgrounds differ in both modes", () => {
    for (const mode of [":root", ".dark"]) {
      expect(colors(mode).canvas).not.toBe(colors(mode, site).page);
    }
  });
});

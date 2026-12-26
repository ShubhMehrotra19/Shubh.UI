import { existsSync, readdirSync, readFileSync } from "node:fs";
import { describe, expect, test } from "vitest";
import { asText, buildRegistry } from "@/scripts/build-registry.mjs";
import type { Component } from "@/lib/registry";
import type { Meta } from "@/registry/meta/types";

const names = readdirSync("registry/ui").map((file) => file.replace(".tsx", ""));

test("there are 25 building blocks", () => {
  expect(names).toHaveLength(25);
});

describe.each(names)("%s", (name) => {
  test("has guidance an assistant can choose by", async () => {
    const meta: Meta = (await import(`../registry/meta/${name}.ts`)).default;
    expect(meta.name).toBe(name);
    expect(meta.purpose.length).toBeLessThan(120);
    expect(meta.use.length).toBeGreaterThan(0);
    expect(meta.avoid.length).toBeGreaterThan(0);
    expect(meta.related.filter((other) => other === name || !names.includes(other))).toEqual([]);
  });

  test("has an example that uses it", () => {
    const path = `registry/examples/${name}.tsx`;
    expect(existsSync(path)).toBe(true);
    expect(readFileSync(path, "utf8")).toContain(`@/registry/ui/${name}"`);
  });
});

describe("registry.json", () => {
  const components: Component[] = buildRegistry();
  const find = (name: string) => components.find((component) => component.name === name)!;

  test("is up to date: if this fails, run `npm run registry`", () => {
    expect(readFileSync("registry.json", "utf8").replace(/\r\n/g, "\n")).toBe(asText(components));
  });

  test("lists a prop's choices, fallback and meaning", () => {
    const variant = find("button").parts[0].props.find((prop) => prop.name === "variant")!;
    expect(variant.type).toBe('"primary" | "gold" | "secondary" | "ghost" | "danger"');
    expect(variant.fallback).toBe('"primary"');
    expect(variant.about).toContain("one primary button");
    expect(find("button").parts[0].native).toBe(true);
  });

  test("lists what comes from Base UI too", () => {
    expect(find("checkbox").parts[0].props.map((prop) => prop.name)).toEqual(expect.arrayContaining(["label", "checked", "onCheckedChange"]));
    expect(find("dialog").parts.map((part) => part.name)).toEqual(expect.arrayContaining(["Dialog", "DialogTrigger", "DialogContent"]));
  });

  test("brings every file a component needs, with the user's own paths", () => {
    const table = find("data-table");
    expect(table.needs).toEqual(expect.arrayContaining(["checkbox", "skeleton"]));
    expect(table.files[0].path).toBe("components/crescent/data-table.tsx");
    expect(table.packages).toEqual(["@base-ui/react", "clsx", "tailwind-merge"]);
    expect(asText(components)).not.toContain("@/registry");
  });
});

test("a key comes before spread props", () => {
  // After them, React builds the element the old way and warns about its children, but only in `next dev`.
  const late = readdirSync("registry/ui").filter((file) => /\{\.\.\.\w+\}(?:(?!<|\/>)[\s\S])*?\skey=/.test(readFileSync(`registry/ui/${file}`, "utf8")));
  expect(late).toEqual([]);
});

import { existsSync, readdirSync, readFileSync } from "node:fs";
import { describe, expect, test } from "vitest";
import { asText, buildRegistry } from "@/scripts/build-registry.mjs";
import { describe as describeComponent, skill } from "@/lib/describe";
import type { Component } from "@/lib/registry";
import type { Meta } from "@/registry/meta/types";

const names = readdirSync("registry/ui").map((file) => file.replace(".tsx", ""));

test("there are 68 components", () => {
  expect(names).toHaveLength(68);
});

describe.each(names)("%s", (name) => {
  test("has guidance an assistant can choose by", async () => {
    const meta: Meta = (await import(`../registry/meta/${name}.ts`)).default;
    expect(meta.name).toBe(name);
    expect(meta.purpose.length).toBeLessThan(120);
    expect(meta.keywords.length).toBeGreaterThan(0);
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

describe("what an assistant reads", () => {
  const components: Component[] = buildRegistry();
  /** About four letters to a token. */
  const tokens = (text: string) => Math.ceil(text.length / 4);

  test("stays short, with the props, an example and no source", () => {
    const long = components.map((component) => [component.name, tokens(describeComponent(component, "https://crescent.example.com"))] as const).filter(([, size]) => size > 750);
    expect(long).toEqual([]);
    const text = describeComponent(components.find((component) => component.name === "select")!, "https://x.y");
    expect(text).toContain("npx shadcn@latest add https://x.y/r/select.json");
    expect(text).toContain("type Option = { value: string");
    expect(text).toContain("<Select label=");
    expect(text).not.toContain("Base.Root");
  });

  test("has whole types, and says what a type can't", () => {
    const text = (name: string) => describeComponent(components.find((component) => component.name === name)!, "https://x.y");
    const broken = components.flatMap((component) => component.parts.flatMap((part) => part.props.map((prop) => `${component.name}: ${prop.type}`)))
      .filter((line) => { const plain = line.replaceAll("=>", ""); return plain.split("<").length !== plain.split(">").length; });
    expect(broken).toEqual([]);
    expect(text("stepper")).toContain("counted from 0");
    expect(text("pagination")).toContain("counted from 1");
    expect(text("menu")).toMatch(/MenuLink \{[^}]*render\?: ReactElement/);
    expect(text("navigation-menu")).toMatch(/NavigationMenuLink \{[^}]*render\?: ReactElement/);
  });

  test("the skill lists every component and stays under 1,700 tokens", () => {
    const text = skill(components, "https://crescent.example.com");
    expect(components.filter(({ name }) => !text.includes(`- ${name}: `))).toEqual([]);
    expect(tokens(text)).toBeLessThan(1700);
  });
});

test("a key comes before spread props", () => {
  // After them, React builds the element the old way and warns about its children, but only in `next dev`.
  const late = readdirSync("registry/ui").filter((file) => /\{\.\.\.\w+\}(?:(?!<|\/>)[\s\S])*?\skey=/.test(readFileSync(`registry/ui/${file}`, "utf8")));
  expect(late).toEqual([]);
});

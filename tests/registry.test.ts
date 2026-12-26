import { existsSync, readdirSync, readFileSync } from "node:fs";
import { describe, expect, test } from "vitest";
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

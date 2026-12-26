import { afterEach, describe, expect, test, vi } from "vitest";

const load = async (env: Record<string, string> = {}) => {
  vi.resetModules();
  vi.stubEnv("NEXT_PUBLIC_SITE_URL", undefined);
  vi.stubEnv("VERCEL_PROJECT_PRODUCTION_URL", undefined);
  for (const [name, value] of Object.entries(env)) vi.stubEnv(name, value);
  return import("@/lib/origin");
};
const from = (host: string) => new Request("http://x/", { headers: { host } });
afterEach(() => vi.unstubAllEnvs());

describe("the address in install commands", () => {
  test("is the one that was set, whatever a visitor claims", async () => {
    expect((await load({ NEXT_PUBLIC_SITE_URL: "https://a.b/" })).originOf(from("evil.example"))).toBe("https://a.b");
    expect((await load({ VERCEL_PROJECT_PRODUCTION_URL: "c.d" })).originOf(from("evil.example"))).toBe("https://c.d");
  });

  test("follows a local address, and no other", async () => {
    const { originOf, caching } = await load();
    expect(originOf(from("localhost:4300"))).toBe("http://localhost:4300");
    expect(originOf(from("192.168.1.20:3000"))).toBe("http://192.168.1.20:3000");
    expect(originOf(from("evil.example"))).not.toContain("evil");
    expect(originOf(from("localhost.evil.example"))).not.toContain("evil");
    expect(caching).toEqual({ "Cache-Control": "no-store" });
  });
});

test("a visitor can't choose their own address", async () => {
  const { visitorOf } = await import("@/lib/contact");
  const headers = new Headers({ "x-vercel-forwarded-for": "1.1.1.1", "x-real-ip": "2.2.2.2", "x-forwarded-for": "3.3.3.3, 4.4.4.4" });
  vi.stubEnv("VERCEL", undefined);
  expect(visitorOf(headers)).toBe("4.4.4.4");
  vi.stubEnv("VERCEL", "1");
  expect(visitorOf(headers)).toBe("1.1.1.1");
});

import { afterEach, beforeEach, describe, expect, test, vi } from "vitest";
import { POST } from "@/app/api/contact/route";
import { readMessage, takeTurn } from "@/lib/contact";

const good = { name: "Asha", email: "asha@example.com", text: "Hello <b>there</b>" };
let visitor = 0;
const post = (data: unknown, from = `visitor-${++visitor}`) =>
  POST(new Request("http://site/api/contact", { method: "POST", headers: { "x-forwarded-for": `1.2.3.${visitor++}, ${from}`, "content-type": "application/json" }, body: typeof data === "string" ? data : JSON.stringify(data) }));

const send = vi.fn();
beforeEach(() => {
  vi.stubGlobal("fetch", send);
  vi.spyOn(console, "error").mockImplementation(() => {});
  vi.stubEnv("RESEND_API_KEY", "key");
  vi.stubEnv("CONTACT_TO", "owner@example.com");
  vi.stubEnv("CONTACT_FROM", "site@example.com");
  send.mockReset().mockResolvedValue(new Response("{}"));
});
afterEach(() => {
  vi.unstubAllGlobals();
  vi.unstubAllEnvs();
  vi.restoreAllMocks();
});

describe("readMessage", () => {
  test("names each problem", () => {
    const result = readMessage({ name: " ", email: "no", text: "" });
    expect(result.ok).toBe(false);
    expect(!result.ok && Object.keys(result.errors)).toEqual(["name", "email", "text"]);
  });

  test.each([null, "text", 5, [], { name: {}, email: [], text: 1 }])("survives %j", (data) => {
    expect(readMessage(data).ok).toBe(false);
  });

  test("a line break can't add a header", () => {
    const result = readMessage({ ...good, name: "Asha\r\nBcc: x@y.z" });
    expect(result.ok && result.message.name).toBe("Asha Bcc: x@y.z");
    expect(readMessage({ ...good, email: "a@b.co\nBcc: x@y.z" }).ok).toBe(false);
  });
});

describe("POST", () => {
  test("sends plain text, with replies going to the visitor", async () => {
    expect((await post(good)).status).toBe(200);
    const body = JSON.parse(send.mock.calls[0][1].body);
    expect(body).toMatchObject({ to: "owner@example.com", from: "site@example.com", reply_to: "asha@example.com" });
    expect(body.text).toContain("Hello <b>there</b>");
    expect(body.html).toBeUndefined();
  });

  test("never says sent when Resend refuses or can't be reached", async () => {
    send.mockResolvedValueOnce(new Response("no", { status: 403 }));
    expect((await post(good)).status).toBe(502);
    send.mockRejectedValueOnce(new Error("timeout"));
    expect((await post(good)).status).toBe(502);
  });

  test("says so when email isn't set up", async () => {
    vi.stubEnv("RESEND_API_KEY", "");
    const response = await post(good);
    expect(response.status).toBe(503);
    expect((await response.json()).error).toContain("wasn't sent");
    expect(send).not.toHaveBeenCalled();
  });

  test("turns away broken requests and quietly drops programs", async () => {
    expect((await post("{")).status).toBe(400);
    expect((await post({ ...good, website: "spam" })).status).toBe(200);
    expect(send).not.toHaveBeenCalled();
  });

  test("stops the sixth message in an hour", async () => {
    for (let i = 0; i < 5; i++) expect((await post(good, "busy")).status).toBe(200);
    expect((await post(good, "busy")).status).toBe(429);
    expect(takeTurn("busy", Date.now() + 3_600_001)).not.toBeNull();
  });

  test("a message that couldn't be sent doesn't count", async () => {
    send.mockResolvedValue(new Response("no", { status: 500 }));
    for (let i = 0; i < 7; i++) expect((await post(good, "unlucky")).status).toBe(502);
  });

  test("stops everyone at fifty, even without an address", async () => {
    const later = Date.now() + 9e6;
    for (let i = 0; i < 50; i++) expect(takeTurn(null, later)).not.toBeNull();
    expect(takeTurn(null, later)).toBeNull();
    expect(takeTurn("new", later)).toBeNull();
    takeTurn(null, later + 9e6)?.();
  });

  test("turns away long bodies and other kinds of post", async () => {
    expect((await post({ ...good, text: "x".repeat(40_000) })).status).toBe(413);
    const plain = new Request("http://site/api/contact", { method: "POST", headers: { "content-type": "text/plain" }, body: JSON.stringify(good) });
    expect((await POST(plain)).status).toBe(415);
    expect(send).not.toHaveBeenCalled();
  });
});

export type Message = { name: string; email: string; text: string };
export type FieldErrors = Partial<Record<keyof Message, string>>;

const field = (data: unknown, name: string) => {
  const value = data && typeof data === "object" ? (data as Record<string, unknown>)[name] : undefined;
  return typeof value === "string" ? value.trim() : "";
};

/** Checks what a visitor sent. The page and the server use the same rules and words. */
export function readMessage(data: unknown): { ok: true; message: Message } | { ok: false; errors: FieldErrors } {
  // One line each: a line break here could add headers to the email.
  const name = field(data, "name").replace(/\s+/g, " ");
  const email = field(data, "email");
  const text = field(data, "text");
  const errors: FieldErrors = {};
  if (!name) errors.name = "Enter your name.";
  else if (name.length > 100) errors.name = "Use 100 characters or fewer.";
  if (!/^[^\s@<>,;"]+@[^\s@<>,;"]+\.[^\s@<>,;"]+$/.test(email) || email.length > 254) errors.email = "Enter an email address, like name@example.com.";
  if (!text) errors.text = "Write a message.";
  else if (text.length > 5000) errors.text = "Use 5,000 characters or fewer.";
  return Object.keys(errors).length ? { ok: false, errors } : { ok: true, message: { name, email, text } };
}

export function emailSettings() {
  const { RESEND_API_KEY: key, CONTACT_TO: to, CONTACT_FROM: from } = process.env;
  return key && to && from ? { key, to, from } : null;
}

const HOUR = 3_600_000;
let sent: { visitor: string | null; time: number }[] = [];

/** Who is asking, from headers the host sets itself. A visitor can write the start of `x-forwarded-for`, but not its end. */
export const visitorOf = (headers: Headers) =>
  headers.get("x-vercel-forwarded-for") ?? headers.get("x-real-ip") ?? headers.get("x-forwarded-for")?.split(",").at(-1)?.trim() ?? null;

/**
 * Five messages an hour from one visitor and fifty from everyone. Kept in memory, so it is a brake and not a wall.
 * Gives a way to take the message back out if it couldn't be sent, or null when there have been too many.
 */
export function takeTurn(visitor: string | null, now = Date.now()) {
  sent = sent.filter((entry) => now - entry.time < HOUR);
  if (sent.length >= 50 || (visitor && sent.filter((entry) => entry.visitor === visitor).length >= 5)) return null;
  const entry = { visitor, time: now };
  sent.push(entry);
  return () => {
    sent = sent.filter((other) => other !== entry);
  };
}

/** The body as text, or null when it is longer than `limit` bytes. Stops reading there. */
export async function readBody(request: Request, limit = 32_768) {
  const reader = request.body?.getReader();
  if (!reader) return "";
  const decoder = new TextDecoder();
  let text = "";
  let size = 0;
  for (;;) {
    const { done, value } = await reader.read();
    if (done) return text + decoder.decode();
    size += value.byteLength;
    if (size > limit) {
      await reader.cancel();
      return null;
    }
    text += decoder.decode(value, { stream: true });
  }
}

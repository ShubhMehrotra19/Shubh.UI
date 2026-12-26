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

const visits = new Map<string, number[]>();

/** Five messages an hour from one visitor. Kept in memory, so it is a brake and not a wall. */
export function isTooMany(visitor: string, now = Date.now()) {
  const recent = (visits.get(visitor) ?? []).filter((time) => now - time < 3_600_000);
  if (recent.length >= 5) return true;
  if (visits.size > 5000) visits.clear();
  visits.set(visitor, [...recent, now]);
  return false;
}

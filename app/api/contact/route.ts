import { emailSettings, isTooMany, readMessage } from "@/lib/contact";

const answer = (status: number, body: object) => Response.json(body, { status });

export async function POST(request: Request) {
  const data = await request.json().catch(() => null);
  // People never see this field, so only a program fills it in. Say nothing useful to it.
  if (data?.website) return answer(200, {});

  const result = readMessage(data);
  if (!result.ok) return answer(400, { errors: result.errors });

  const settings = emailSettings();
  if (!settings) return answer(503, { error: "Email isn't set up on this site yet, so your message wasn't sent." });

  const visitor = request.headers.get("x-forwarded-for")?.split(",")[0].trim() || "unknown";
  if (isTooMany(visitor)) return answer(429, { error: "That's a lot of messages. Try again in an hour." });

  const { name, email, text } = result.message;
  try {
    const response = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { Authorization: `Bearer ${settings.key}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        from: settings.from,
        to: settings.to,
        reply_to: email,
        subject: `Crescent: message from ${name}`,
        // Plain text, so nothing a visitor types can become markup.
        text: `${text}\n\nFrom ${name}, ${email}`,
      }),
      signal: AbortSignal.timeout(10_000),
    });
    if (response.ok) return answer(200, {});
    console.error("Resend refused a message:", response.status, await response.text());
  } catch (error) {
    console.error("Resend could not be reached:", error);
  }
  return answer(502, { error: "Your message couldn't be sent. Try again in a minute." });
}

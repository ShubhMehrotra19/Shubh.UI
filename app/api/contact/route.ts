import { emailSettings, readBody, readMessage, takeTurn, visitorOf } from "@/lib/contact";

const answer = (status: number, body: object) => Response.json(body, { status });

export async function POST(request: Request) {
  // Other websites can't send this type without asking first, so they can't use a visitor's browser to post here.
  if (!request.headers.get("content-type")?.startsWith("application/json")) return answer(415, { error: "Send the message as JSON." });
  const body = await readBody(request).catch(() => "");
  if (body === null) return answer(413, { error: "That message is too long." });
  let data;
  try {
    data = JSON.parse(body);
  } catch {
    data = null;
  }
  // People never see this field, so only a program fills it in. Say nothing useful to it.
  if (data?.website) return answer(200, {});

  const result = readMessage(data);
  if (!result.ok) return answer(400, { errors: result.errors });

  const settings = emailSettings();
  if (!settings) return answer(503, { error: "Email isn't set up on this site yet, so your message wasn't sent." });

  const giveBack = takeTurn(visitorOf(request.headers));
  if (!giveBack) return answer(429, { error: "That's a lot of messages. Try again in an hour." });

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
    console.error("Resend refused a message:", response.status);
  } catch (error) {
    console.error("Resend could not be reached:", error);
  }
  giveBack();
  return answer(502, { error: "Your message couldn't be sent. Try again in a minute." });
}

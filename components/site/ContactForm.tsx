"use client";

import { useRef, useState, useSyncExternalStore, type FormEvent } from "react";
import { readMessage, type FieldErrors } from "@/lib/contact";

const box =
  "site-focus mt-1.5 block w-full rounded-none border border-site-quiet bg-site-raised px-3 text-site-ink aria-invalid:border-2 aria-invalid:border-site-ink";

const never = () => () => {};

export function ContactForm() {
  // Until React has started, sending would only reload the page.
  const started = useSyncExternalStore(never, () => true, () => false);
  const form = useRef<HTMLFormElement>(null);
  const [errors, setErrors] = useState<FieldErrors>({});
  const [failure, setFailure] = useState("");
  const [state, setState] = useState<"ready" | "sending" | "sent">("ready");

  function show(found: FieldErrors) {
    setErrors(found);
    const first = Object.keys(found)[0];
    if (first) (form.current?.elements.namedItem(first) as HTMLElement | null)?.focus();
  }

  async function send(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (state === "sending") return;
    const data = Object.fromEntries(new FormData(event.currentTarget));
    const result = readMessage(data);
    setFailure("");
    show(result.ok ? {} : result.errors);
    if (!result.ok) return;
    setState("sending");
    try {
      const response = await fetch("/api/contact", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(data) });
      if (response.ok) return setState("sent");
      const answer = await response.json().catch(() => ({}));
      if (answer.errors) show(answer.errors);
      else setFailure(answer.error ?? "Your message couldn't be sent. Try again in a minute.");
    } catch {
      setFailure("Your message couldn't be sent. Check your connection and try again.");
    }
    setState("ready");
  }

  if (state === "sent") {
    return (
      <div role="status" className="self-start border border-site-line bg-site-raised p-6">
        <p className="text-heading">Message sent</p>
        <p className="mt-1 text-site-quiet">Thank you. Any reply will go to the email address you gave.</p>
      </div>
    );
  }

  const describe = (name: keyof FieldErrors) => ({
    id: name,
    name,
    "aria-invalid": errors[name] ? true : undefined,
    "aria-describedby": errors[name] ? `${name}-error` : undefined,
  });
  const problem = (name: keyof FieldErrors) =>
    errors[name] && <p id={`${name}-error`} className="mt-1.5 text-small">{errors[name]}</p>;

  return (
    <form ref={form} method="post" noValidate onSubmit={send} className="flex flex-col gap-6">
      <div>
        <label htmlFor="name" className="text-small">Name</label>
        <input {...describe("name")} autoComplete="name" className={`${box} h-12`} />
        {problem("name")}
      </div>
      <div>
        <label htmlFor="email" className="text-small">Email</label>
        <input {...describe("email")} type="email" autoComplete="email" className={`${box} h-12`} />
        {problem("email")}
      </div>
      <div>
        <label htmlFor="text" className="text-small">Message</label>
        <textarea {...describe("text")} rows={6} className={`${box} resize-y py-2.5`} />
        {problem("text")}
      </div>
      <div hidden>
        <label htmlFor="website">Leave this empty</label>
        <input id="website" name="website" tabIndex={-1} autoComplete="off" />
      </div>
      <div>
        <button type="submit" disabled={!started} aria-disabled={state === "sending"} className="site-focus site-button text-small">
          {state === "sending" ? "Sending" : "Send message"}
        </button>
        <noscript><p className="mt-3 text-small">This form needs JavaScript. You can open an issue on GitHub instead.</p></noscript>
        <p role="alert" className="mt-3 text-small">{failure}</p>
      </div>
    </form>
  );
}

import type { Metadata } from "next";
import { ContactForm } from "@/components/site/ContactForm";
import { emailSettings } from "@/lib/contact";
import { site } from "@/lib/site";

export const metadata: Metadata = {
  title: "Contact",
  description: "Ask a question about Crescent, or suggest a component.",
  alternates: { canonical: "/contact" },
};

/** Looks at the email settings on each visit, so adding them needs no new build. */
export const dynamic = "force-dynamic";

export default function ContactPage() {
  const issues = <a href={`${site.repository}/issues`} className="site-focus site-link">an issue on GitHub</a>;
  return (
    <div className="grid gap-x-16 gap-y-12 pt-10 sm:pt-16 lg:grid-cols-2">
      <div>
        <h1 className="text-display">Say hello</h1>
        <p className="mt-6 max-w-[30rem] text-site-quiet">
          Ask about a component, or suggest one that&rsquo;s missing. If something is broken, {issues} is
          best, so others can follow it.
        </p>
      </div>
      {emailSettings() ? (
        <ContactForm />
      ) : (
        <p className="self-start border border-site-line bg-site-raised p-6">
          Email isn&rsquo;t set up on this site yet. For now, please open {issues}.
        </p>
      )}
    </div>
  );
}

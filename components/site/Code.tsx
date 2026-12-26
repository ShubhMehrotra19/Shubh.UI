import { CopyButton } from "@/components/site/CopyButton";
import { highlight } from "@/lib/highlight";

/** Code that is always in view, with a way to copy it. */
export async function Code({ title, code, lang }: { title: string; code: string; lang: "tsx" | "css" | "sh" | "md" }) {
  const html = await highlight(code, lang);
  return (
    <figure className="min-w-0 border border-site-line bg-site-raised">
      <figcaption className="flex items-center justify-between gap-4 border-b border-site-line px-4 py-1 text-small">
        <span className="min-w-0 truncate">{title}</span>
        <CopyButton label="Copy" text={code} />
      </figcaption>
      <pre tabIndex={0} aria-label={title} className={`site-focus max-h-112 overflow-auto p-4 site-code ${lang === "md" ? "whitespace-pre-wrap" : ""}`}>
        <code dangerouslySetInnerHTML={{ __html: html }} />
      </pre>
    </figure>
  );
}

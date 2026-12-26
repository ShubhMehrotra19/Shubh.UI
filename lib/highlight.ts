import "server-only";
import { codeToTokensBase, createCssVariablesTheme, type BundledLanguage } from "shiki";

const theme = createCssVariablesTheme({ name: "site", variablePrefix: "", fontStyle: false });
const marks: Record<string, string> = { "var(--token-keyword)": "k", "var(--token-comment)": "c", "var(--token-string-expression)": "s", "var(--token-string)": "s" };
const escape = (text: string) => text.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

/** Code as small HTML: only keywords, strings and comments are marked. */
export async function highlight(code: string, lang: BundledLanguage) {
  const lines = await codeToTokensBase(code.trimEnd(), { lang, theme });
  return lines
    .map((line) => {
      const runs: { mark?: string; text: string }[] = [];
      for (const { content, color } of line) {
        const mark = marks[color ?? ""];
        const last = runs.at(-1);
        if (last && last.mark === mark) last.text += content;
        else runs.push({ mark, text: content });
      }
      return runs.map(({ mark, text }) => (mark ? `<span class="${mark}">${escape(text)}</span>` : escape(text))).join("");
    })
    .join("\n");
}

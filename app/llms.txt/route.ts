import { RULES } from "@/lib/describe";
import { components, groups } from "@/lib/registry";
import { site } from "@/lib/site";

export const dynamic = "force-static";

/** The way in for AI tools: what there is, and where to read about each. */
export function GET() {
  const text = [
    `# ${site.name}`,
    `> ${site.description}`,
    `Setup and theming: ${site.url}/docs`,
    `Design rules:\n${RULES.map((rule) => `- ${rule}`).join("\n")}`,
    ...groups.map((group) => `## ${group}\n\n${components.filter((component) => component.group === group)
      .map(({ name, title, purpose }) => `- [${title}](${site.url}/ai/${name}.md): ${purpose}`).join("\n")}`),
  ].join("\n\n");
  return new Response(`${text}\n`, { headers: { "Content-Type": "text/plain; charset=utf-8" } });
}

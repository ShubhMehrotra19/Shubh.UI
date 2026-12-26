import { add, firstTime, RULES } from "@/lib/describe";
import { caching, originOf } from "@/lib/origin";
import { components, groups } from "@/lib/registry";
import { site } from "@/lib/site";

/** The way in for AI tools: what there is, how to get it, and where to read about each. */
export function GET(request: Request) {
  const origin = originOf(request);
  const text = [
    `# ${site.name}`,
    `> ${site.description}`,
    `Add a component with \`${add(origin, "<name>")}\`. It brings the npm packages too. ${firstTime(origin)}`,
    `Props and an example for each: ${origin}/ai/<name>.md`,
    `Rules:\n${RULES.map((rule) => `- ${rule}`).join("\n")}`,
    ...groups.map((group) => `## ${group}\n\n${components.filter((component) => component.group === group)
      .map(({ name, title, purpose }) => `- [${title}](${origin}/ai/${name}.md): ${purpose}`).join("\n")}`),
  ].join("\n\n");
  return new Response(`${text}\n`, { headers: { ...caching, "Content-Type": "text/plain; charset=utf-8" } });
}

import { skill } from "@/lib/describe";
import { caching, originOf } from "@/lib/origin";
import { components, findComponent, theme } from "@/lib/registry";

const item = (body: object, status = 200) =>
  Response.json({ $schema: "https://ui.shadcn.com/schema/registry-item.json", type: "registry:item", ...body }, { status, headers: caching });
const file = (path: string, content: string, target = path) => ({ path, type: "registry:file", target, content });

/** What `npx shadcn add` reads: a component's files and packages, the theme, or the skill for AI tools. */
export async function GET(request: Request, { params }: { params: Promise<{ file: string }> }) {
  const name = (await params).file.replace(/\.json$/, "");
  if (name === "skill") {
    return item({ name: "crescent-skill", files: [file("SKILL.md", skill(components, originOf(request)), "~/.claude/skills/crescent/SKILL.md")] });
  }
  // On its own, so adding a component never asks to replace a theme someone has changed.
  if (name === "theme") return item({ name: "crescent-theme", files: [file("components/crescent/crescent.css", theme)] });
  const component = findComponent(name);
  if (!component) return Response.json({ error: "No such component." }, { status: 404 });
  const { title, purpose, packages, files } = component;
  return item({ name: `crescent-${name}`, title, description: purpose, dependencies: packages, files: files.map(({ path, code }) => file(path, code)) });
}

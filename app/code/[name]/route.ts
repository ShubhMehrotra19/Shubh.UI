import { highlight } from "@/lib/highlight";
import { components, findComponent, theme } from "@/lib/registry";

export const dynamic = "force-static";
export const dynamicParams = false;
export const generateStaticParams = () => ["theme", ...components.map((component) => component.name)].map((name) => ({ name }));

/** A component's files, or the theme, fetched only when someone opens or copies one. */
export async function GET(_: Request, { params }: { params: Promise<{ name: string }> }) {
  const { name } = await params;
  const files = name === "theme" ? [{ path: "crescent.css", code: theme }] : findComponent(name)!.files;
  return Response.json(await Promise.all(files.map(async ({ path, code }) => ({ path, code, html: await highlight(code, path.endsWith(".css") ? "css" : "tsx") }))));
}

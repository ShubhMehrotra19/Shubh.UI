import { describe } from "@/lib/describe";
import { components, findComponent } from "@/lib/registry";

export const dynamic = "force-static";
export const dynamicParams = false;
export const generateStaticParams = () => components.map(({ name }) => ({ file: `${name}.md` }));

export async function GET(_: Request, { params }: { params: Promise<{ file: string }> }) {
  const component = findComponent((await params).file.replace(/\.md$/, ""))!;
  return new Response(describe(component), { headers: { "Content-Type": "text/markdown; charset=utf-8" } });
}

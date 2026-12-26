import { describe } from "@/lib/describe";
import { caching, originOf } from "@/lib/origin";
import { findComponent } from "@/lib/registry";

export async function GET(request: Request, { params }: { params: Promise<{ file: string }> }) {
  const component = findComponent((await params).file.replace(/\.md$/, ""));
  if (!component) return new Response("No such component. See /llms.txt for the list.\n", { status: 404 });
  return new Response(describe(component, originOf(request)), { headers: { ...caching, "Content-Type": "text/markdown; charset=utf-8" } });
}

import { Replay } from "@/app/(samples)/Replay";
import { components } from "@/lib/registry";
import { Toaster } from "@/registry/ui/toast";

/** Samples that move once and then rest. */
const once = new Set(["text-reveal", "reveal", "number-ticker", "rotating-words", "scramble-text", "line-draw"]);

export const dynamicParams = false;
export const generateStaticParams = () => components.map(({ name }) => ({ name }));

/** One component's example on a page of its own. */
export default async function SamplePage({ params }: { params: Promise<{ name: string }> }) {
  const { name } = await params;
  const { default: Example } = await import(`@/registry/examples/${name}`);
  const { example: source, group } = components.find((component) => component.name === name)!;
  return (
    <main className="mx-auto flex max-w-2xl justify-center px-5 py-10 [&>[class*=max-w]:not([class*=max-w-full])]:w-full">
      <h1 className="sr-only">{name} sample</h1>
      {group === "Motion" ? <Replay again={once.has(name)}><Example /></Replay> : <Example />}
      {source.includes("crescent/toast") && <Toaster />}
    </main>
  );
}

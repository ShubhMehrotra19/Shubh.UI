import { components } from "@/lib/registry";
import { Toaster } from "@/registry/ui/toast";

export const dynamicParams = false;
export const generateStaticParams = () => components.map(({ name }) => ({ name }));

/** One component's example on a page of its own. */
export default async function SamplePage({ params }: { params: Promise<{ name: string }> }) {
  const { name } = await params;
  const { default: Example } = await import(`@/registry/examples/${name}`);
  const source = components.find((component) => component.name === name)!.example;
  return (
    <main className="mx-auto flex max-w-2xl justify-center px-5 py-10 [&>[class*=max-w]:not([class*=max-w-full])]:w-full">
      <h1 className="sr-only">{name} sample</h1>
      <Example />
      {source.includes("crescent/toast") && <Toaster />}
    </main>
  );
}

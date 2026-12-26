import { CodeBlock } from "@/registry/ui/code-block";

const code = `/** How much of the Moon is lit, from 0 to 1. */
export function lit(age: number) {
  const turn = (age / 29.53) * 2 * Math.PI;
  return (1 - Math.cos(turn)) / 2;
}`;

export default function CodeBlockExample() {
  return (
    <div className="w-full max-w-lg">
      <CodeBlock title="moon.ts" lineNumbers code={code} />
    </div>
  );
}

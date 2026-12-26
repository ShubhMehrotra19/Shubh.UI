import { Card } from "@/registry/ui/card";
import { Reveal } from "@/registry/ui/reveal";

export default function RevealExample() {
  return (
    <Reveal className="grid w-full gap-4 sm:grid-cols-3">
      <Card title="New moon" description="The best nights for faint galaxies." />
      <Card title="First quarter" description="Long shadows along the craters." />
      <Card title="Full moon" description="Too bright for stars, fine for a walk." />
    </Reveal>
  );
}

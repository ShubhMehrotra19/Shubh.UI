import { TextReveal } from "@/registry/ui/text-reveal";

export default function TextRevealExample() {
  return (
    <div className="max-w-lg">
      <TextReveal as="h2" className="text-3xl leading-tight font-semibold tracking-tight">The Moon drifts away from us by a few centimeters every year</TextReveal>
      <TextReveal by="lines" delay={0.4} className="mt-4 text-cr-muted">Laser beams bounced off mirrors that astronauts left there measure the distance.</TextReveal>
    </div>
  );
}

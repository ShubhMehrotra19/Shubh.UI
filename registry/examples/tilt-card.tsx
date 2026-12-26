import { TiltCard } from "@/registry/ui/tilt-card";

export default function TiltCardExample() {
  return (
    <div className="max-w-xs">
      <TiltCard>
        <p className="text-base font-semibold">Night pass</p>
        <p className="mt-1 text-cr-muted">Ten visits, any clear night.</p>
        <p className="mt-8 text-3xl font-semibold tracking-tight">€90</p>
      </TiltCard>
    </div>
  );
}

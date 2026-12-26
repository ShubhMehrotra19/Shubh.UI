import { Stepper } from "@/registry/ui/stepper";

export default function StepperExample() {
  return <Stepper current={1} steps={[{ label: "Choose a night" }, { label: "Your details", description: "Name and email" }, { label: "Pay" }]} />;
}
